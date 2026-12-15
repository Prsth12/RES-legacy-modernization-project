var EmailTemplate = require('email-templates').EmailTemplate;
var Path = require('path');
var templatesDir = Path.resolve('./public', 'report_templates');
var Pdf = require('html-pdf');

module.exports = {
    generatePDF
}

function generatePDF(data, templatePath, clientID, userID, fileName) {
    return new Promise(function (resolve, reject) {
        var template = new EmailTemplate(Path.join(templatesDir, templatePath));
        template.render(data, function (err, results) {
            if (err) {
                reject(err);
            } else {
                var options = {
                    format: "A4",
                    "header": {
                        "height": "14mm"
                    },
                    "footer": {
                        "height": "14mm",
                        "contents": '<div id="pageFooter" style="text-align: center;font-style: italic">www.reentrysoftware.com</div>'
                    }
                };
                var filePath = Path.resolve('./reports/' + fileName + '-' + data.data._id + '.pdf');
                Pdf.create(results.html, options).toFile(Path.resolve(filePath), function (err, pdfStream) {
                    if (err) {
                        reject(err);
                    } else {
                        resolve({message: "created"});
                    }
                });
            }
        });
    })
}