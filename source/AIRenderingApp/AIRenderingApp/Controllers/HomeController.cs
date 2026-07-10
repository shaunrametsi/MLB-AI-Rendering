using AIRenderingApp.Models;
using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace AIRenderingApp.Controllers
{
    public class HomeController : Controller
    {
        private readonly ILogger<HomeController> _logger;
        private readonly string ReplicateToken;

        public HomeController(ILogger<HomeController> logger)
        {
            _logger = logger;
            ReplicateToken = Environment.GetEnvironmentVariable("REPLICATE_TOKEN");
        }

        [HttpGet]
        public IActionResult Index()
        {
            return View();
        }

        [HttpPost]
        [Route("generate")]
        public async Task<IActionResult> Generate([FromBody] GenerateRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Prompt))
            {
                return BadRequest("Prompt cannot be empty.");
            }

            List<string> images = await RenderModel(request.Prompt);

            return Json(images);
        }

        public async Task<List<string>> RenderModel(string prompt)
        {
            List<string> imageUrls = new List<string>();

            using var client = new HttpClient();

            client.DefaultRequestHeaders.Authorization =
                new AuthenticationHeaderValue("Bearer", ReplicateToken);

            client.DefaultRequestHeaders.Accept.Add(
                new MediaTypeWithQualityHeaderValue("application/json"));

            var requestBody = new
            {
                version = "93d72f81bd019dde2bfcba9585a6f74e600b13a43a96eb01a42da54f5ab4df6a",
                input = new
                {
                    prompt = prompt,
                    aspect_ratio = "16:9",
                    num_outputs = 4,
                    guidance_scale = 3.5
                }
            };

            var json = JsonSerializer.Serialize(requestBody);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await client.PostAsync(
                "https://api.replicate.com/v1/predictions",
                content);

            var responseString = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                imageUrls.Add($"Error: {responseString}");
                return imageUrls;
            }

            using var doc = JsonDocument.Parse(responseString);

            string predictionId = doc.RootElement
                .GetProperty("id")
                .GetString();

            string status = "";

            while (status != "succeeded" && status != "failed")
            {
                await Task.Delay(2000);

                var checkResponse = await client.GetAsync(
                    $"https://api.replicate.com/v1/predictions/{predictionId}");

                var checkString = await checkResponse.Content.ReadAsStringAsync();

                using var checkDoc = JsonDocument.Parse(checkString);

                status = checkDoc.RootElement
                    .GetProperty("status")
                    .GetString();

                if (status == "succeeded")
                {
                    var outputArray = checkDoc.RootElement.GetProperty("output");

                    foreach (var element in outputArray.EnumerateArray())
                    {
                        imageUrls.Add(element.GetString());
                    }
                }
                else if (status == "failed")
                {
                    imageUrls.Add("Generation failed.");
                }
            }

            return imageUrls;
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult Error()
        {
            return View(new ErrorViewModel
            {
                RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier
            });
        }
    }

    public class GenerateRequest
    {
        public string Prompt { get; set; }
    }
}