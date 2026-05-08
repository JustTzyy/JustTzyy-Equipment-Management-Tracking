using System.Text;
using backend.Data;
using backend.Middleware;
using backend.Repositories.Implementations;
using backend.Repositories.Interfaces;
using backend.Services.Implementations;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// ── Database ──────────────────────────────────────────────────────────────────
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")!;
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString)));

// ── Authentication (JWT) ──────────────────────────────────────────────────────
var jwtKey = builder.Configuration["Jwt:Key"]!;
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer           = true,
            ValidateAudience         = true,
            ValidateLifetime         = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer              = builder.Configuration["Jwt:Issuer"],
            ValidAudience            = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey         = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

builder.Services.AddAuthorization();

// ── CORS ──────────────────────────────────────────────────────────────────────
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendDev", policy =>
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials());
});

// ── Repositories ──────────────────────────────────────────────────────────────
builder.Services.AddScoped<IUserRepository,            UserRepository>();
builder.Services.AddScoped<IEquipmentRepository,       EquipmentRepository>();
builder.Services.AddScoped<ISiteRepository,            SiteRepository>();
builder.Services.AddScoped<ISiteAssignmentRepository,  SiteAssignmentRepository>();
builder.Services.AddScoped<IInventoryRepository,       InventoryRepository>();
builder.Services.AddScoped<IEmployeeRepository,        EmployeeRepository>();
builder.Services.AddScoped<IKeyCheckoutRepository,     KeyCheckoutRepository>();
builder.Services.AddScoped<ISalesRepository,           SalesRepository>();
builder.Services.AddScoped<IAuditRepository,           AuditRepository>();

// ── Services ──────────────────────────────────────────────────────────────────
builder.Services.AddScoped<IAuditService,          AuditService>();
builder.Services.AddScoped<IAuthService,           AuthService>();
builder.Services.AddScoped<IUserService,           UserService>();
builder.Services.AddScoped<IEquipmentService,      EquipmentService>();
builder.Services.AddScoped<ISiteService,           SiteService>();
builder.Services.AddScoped<ISiteAssignmentService, SiteAssignmentService>();
builder.Services.AddScoped<IInventoryService,      InventoryService>();
builder.Services.AddScoped<IEmployeeService,       EmployeeService>();
builder.Services.AddScoped<IKeyCheckoutService,    KeyCheckoutService>();
builder.Services.AddScoped<ISalesService,          SalesService>();

// ── Controllers & API docs ────────────────────────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Construction Tracker API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        In          = ParameterLocation.Header,
        Description = "Enter: Bearer {token}",
        Name        = "Authorization",
        Type        = SecuritySchemeType.ApiKey
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// ── Middleware pipeline ───────────────────────────────────────────────────────
app.UseMiddleware<ExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("FrontendDev");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// ── Seed admin user ───────────────────────────────────────────────────────────
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    const string adminEmail = "digaljustin099@gmail.com";
    var adminUser = db.Users.FirstOrDefault(u => u.Email == adminEmail);
    if (adminUser is null)
    {
        db.Users.Add(new backend.Models.User
        {
            GoogleId   = "seeded",
            Email      = adminEmail,
            Name       = "Justin Digal",
            Role       = backend.Models.UserRole.Admin,
            IsApproved = true,
            CreatedAt  = DateTime.UtcNow
        });
    }
    else if (adminUser.Role != backend.Models.UserRole.Admin || !adminUser.IsApproved)
    {
        adminUser.Role       = backend.Models.UserRole.Admin;
        adminUser.IsApproved = true;
    }
    db.SaveChanges();
}

app.Run();
