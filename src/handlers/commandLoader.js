import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

async function loadCommands() {
  const dirname = path.dirname(fileURLToPath(import.meta.url));
  const maindir = path.join(dirname, '..', 'commands');
  const subdirs = await fs.readdir(maindir, { withFileTypes: true});
  const commands = new Map();
  
  console.log('Loading commands...');
  
  for (const subdir of subdirs) {
    if (!subdir.isDirectory()) continue;
    
    const commanddir = path.join(maindir, subdir.name);
    const files = await fs.readdir(commanddir);
    let count = 0;
    for (const file of files) {
      if (file.endsWith('.js')) {
        const filepath = path.join(commanddir, file);
        const fileurl = pathToFileURL(filepath);
        
        try {
          const mod = await import(fileurl);
          const cmd = mod.default;
          if (!cmd) {
            console.log(`No default export in ${file}\t Skipping...`);
            continue;
          }
          const aliases = cmd.aliases ?? [];
          
          if (!cmd.name) {
            console.log(`No command name in ${file}`);
            continue;
          }
          if (typeof cmd.run !== 'function') {
            console.log(`No command function in ${file}`);
            continue;
          }
          
          if (commands.has(cmd.name)) {
            console.log(`${cmd.name} already exists in map. Duplicate source: ${file}`);
          } else {
            commands.set(cmd.name, cmd);
          }
          
          for (const alias of aliases) {
            if (!alias) continue;
            if (commands.has(alias)) {
              console.log(`Duplicate alias '${alias}' found in ${file}`);
              continue;
            }
            commands.set(alias, cmd);
          }
          count++;
        } catch (err) {
          console.log(`Failed to read ${file}:`, err);
        }
      }
    }
  console.log(`✅Loaded ${count} ${subdir.name} command(s)`);
  }
  return commands;
}

export default loadCommands;