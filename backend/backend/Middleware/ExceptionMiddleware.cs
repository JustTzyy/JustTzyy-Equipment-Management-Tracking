using System.Net;
using System.Text.Json;
using backend.Exceptions;

namespace backend.Middleware;

public class ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unhandled exception: {Message}", ex.Message);
            await HandleExceptionAsync(context, ex);
        }
    }

    private static async Task HandleExceptionAsync(HttpContext context, Exception ex)
    {
        var (statusCode, message) = ex switch
        {
            NotFoundException      => (HttpStatusCode.NotFound,            ex.Message),
            UnauthorizedException  => (HttpStatusCode.Unauthorized,        ex.Message),
            ForbiddenException     => (HttpStatusCode.Forbidden,           ex.Message),
            Exceptions.ValidationException => (HttpStatusCode.BadRequest,  ex.Message),
            _                      => (HttpStatusCode.InternalServerError, "An unexpected error occurred.")
        };

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)statusCode;

        var response = new
        {
            statusCode = (int)statusCode,
            message,
            details = ex is not NotFoundException
                      && ex is not UnauthorizedException
                      && ex is not ForbiddenException
                      && ex is not Exceptions.ValidationException
                ? null
                : (string?)null
        };

        await context.Response.WriteAsync(JsonSerializer.Serialize(response));
    }
}
