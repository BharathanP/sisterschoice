const fs = require('fs');
const path = require('path');
const vm = require('vm');

const sourceDirectory = path.join(__dirname, '..', 'src');
const files = [];

const collectJavaScriptFiles = (directory) => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      collectJavaScriptFiles(entryPath);
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      files.push(entryPath);
    }
  }
};

collectJavaScriptFiles(sourceDirectory);

let hasErrors = false;
for (const file of files) {
  try {
    new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
  } catch (error) {
    hasErrors = true;
    console.error(`Syntax error in ${path.relative(process.cwd(), file)}: ${error.message}`);
  }
}

if (hasErrors) {
  process.exitCode = 1;
} else {
  console.log(`Backend syntax check passed (${files.length} JavaScript files).`);
}
