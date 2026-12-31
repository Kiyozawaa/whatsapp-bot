import { config } from './../../config.js';

export default {
  name: 'help',
  desc: 'Get info about commands.',
  aliases: ['h', 'info'],
  async run(ctx, msg, args) {
    const jid = msg.key.remoteJid;
    const cmds = await ctx.commandsReady;
    const text = [];
    
    if (args.length) {
      const cmd = cmds.get(args[0].toLowerCase().trim());
      
      if (cmd) {
        text.push(
          `\`${cmd.name}\``, '\n\n',
          cmd.desc,
          cmd.aliases.length ? `\n\nAliases:  \`${cmd.aliases.join(', ')}\`` : null,
          cmd.parameters ? `\n\nOptional Parameters: \`${cmd.parameters}\`` : null,
          cmd.usage ? `\n\nUsage: \`${config.prefix}${cmd.usage}\`` : null,
        );
        return ctx.sock.sendMessage(jid, { text: text.filter(Boolean).join('') }, { quoted: msg });
      } else {
        return ctx.sock.sendMessage(jid, { text: 'Command not found.' }, { quoted: msg });
      }
    }
    
    for (const cmd of cmds) {
      const [name, func] = cmd;
      if (func.aliases.includes(name)) continue;
      text.push(`\`${name}\``, '\n', func.desc, '\n\n');
    }
    text.push(
      `Type \`${config.prefix}help <cmd name>\` for more info about that specific command.`,
      '\n',
      `E.g.: \`${config.prefix}help sticker\``,
    );
    return ctx.sock.sendMessage(jid, { text: text.join('') }, { quoted: msg });
  },
}