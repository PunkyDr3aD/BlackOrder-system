const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType
} = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

if (!TOKEN || !CLIENT_ID || !GUILD_ID) {
  console.error('Configure DISCORD_TOKEN, CLIENT_ID e GUILD_ID.');
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const roles = [
  ['👑 Fundador BlackOrder', 0xD4AF37],
  ['👑 PunkyDr3ad', 0xC0392B],
  ['👑 Marvo', 0xC0392B],
  ['👑 Quikzin', 0xC0392B],
  ['🛡️ Conselho', 0x8E1B1B],
  ['⚔️ Capitão', 0xB8860B],
  ['🔥 Membro BlackOrder', 0x992D22],
  ['🗡️ Recruta', 0x777777],
  ['🤖 Bots', 0x5865F2]
];

const categories = [
  {
    name: '📜・INFORMAÇÕES',
    channels: [
      '📢・avisos-oficiais',
      '📜・regras-do-clan',
      '👑・hierarquia-blackorder',
      '👋・boas-vindas',
      '📅・agenda-de-eventos',
      '📋・comunicados'
    ]
  },
  {
    name: '⚔️・BLACKORDER',
    channels: [
      '💬・chat-geral',
      '🎮・priston-tale',
      '😂・resenha',
      '📸・prints-e-momentos',
      '🏆・conquistas',
      '💡・sugestoes'
    ]
  },
  {
    name: '🔥・UP E PARTY',
    channels: [
      '📍・organizar-party',
      '⚔️・up-medium-hard',
      '🗺️・locais-de-up',
      '🧙・classes-e-builds',
      '📢・procurando-party',
      '📊・organizacao-de-up'
    ]
  },
  {
    name: '💀・BATALHAS E BC',
    channels: [
      '⚔️・blackorder-bc',
      '📋・escalacao-bc',
      '🎯・estrategias',
      '📍・posicionamento',
      '🏆・resultados-de-batalhas',
      '📸・registros-de-bc'
    ]
  },
  {
    name: '🤝・RECRUTAMENTO',
    channels: [
      '📢・recrutamento-aberto',
      '📝・formulario-de-recrutamento',
      '🔍・avaliacao-de-recrutas',
      '👋・apresentacao-de-membros',
      '📋・recrutas-em-avaliacao'
    ]
  },
  {
    name: '👑・LIDERANÇA',
    private: 4,
    channels: [
      '🔒・chat-lideranca',
      '📋・planejamento-interno',
      '🤝・relacoes-publicas',
      '⚖️・decisoes-do-clan',
      '📊・relatorios',
      '📝・reunioes'
    ],
    voice: ['👑・Liderança']
  },
  {
    name: '🛡️・CONSELHO E ORGANIZAÇÃO',
    private: 5,
    channels: [
      '📋・organizacao-interna',
      '⚔️・coordenacao-de-bc',
      '🔥・coordenacao-de-up',
      '📝・ocorrencias',
      '🤝・relacionamento-com-outros-clans'
    ],
    voice: ['🛡️・Conselho']
  },
  {
    name: '🔊・CANAIS DE VOZ',
    channels: [],
    voice: [
      '🔊・Resenha BlackOrder',
      '⚔️・UP Party 01',
      '⚔️・UP Party 02',
      '⚔️・UP Party 03',
      '💀・BC BlackOrder',
      '🎮・AFK'
    ]
  }
];

const command = new SlashCommandBuilder()
  .setName('configurar')
  .setDescription('Configura o servidor BlackOrder')
  .setDefaultMemberPermissions(
    PermissionFlagsBits.Administrator
  );

let configuring = false;

client.once('ready', () => {
  console.log('BLACKORDER SYSTEM ONLINE!');
  console.log(client.user.tag);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== 'configurar') return;

  if (
    interaction.guildId !== GUILD_ID ||
    !interaction.memberPermissions?.has(
      PermissionFlagsBits.Administrator
    )
  ) {
    return interaction.reply({
      content: 'Sem autorização.',
      ephemeral: true
    });
  }

  if (configuring) {
    return interaction.reply({
      content: 'Configuração já em andamento.',
      ephemeral: true
    });
  }

  configuring = true;

  try {
    await interaction.deferReply({
      ephemeral: true
    });

    const guild = interaction.guild;
    const bot = await guild.members.fetchMe();

    if (!bot.permissions.has([
      PermissionFlagsBits.ManageRoles,
      PermissionFlagsBits.ManageChannels
    ])) {
      throw new Error(
        'O bot precisa gerenciar cargos e canais.'
      );
    }

    await guild.roles.fetch();
    await guild.channels.fetch();

    const createdRoles = [];

    for (const [name, color] of roles) {
      let role = guild.roles.cache.find(
        r => r.name === name
      );

      if (!role) {
        role = await guild.roles.create({
          name,
          color,
          hoist: true,
          permissions: []
        });
      }

      createdRoles.push(role);
    }

    for (const item of categories) {
      let category = guild.channels.cache.find(
        c => c.name === item.name &&
        c.type === ChannelType.GuildCategory
      );

      const permissions = [];

      if (item.private) {
        permissions.push({
          id: guild.roles.everyone.id,
          deny: [
            PermissionFlagsBits.ViewChannel
          ]
        });

        permissions.push({
          id: client.user.id,
          allow: [
            PermissionFlagsBits.ViewChannel
          ]
        });

        for (const role of createdRoles.slice(
          0, item.private
        )) {
          permissions.push({
            id: role.id,
            allow: [
              PermissionFlagsBits.ViewChannel
            ]
          });
        }
      }

      if (!category) {
        category = await guild.channels.create({
          name: item.name,
          type: ChannelType.GuildCategory,
          permissionOverwrites: permissions
        });
      } else if (item.private) {
        await category.permissionOverwrites.set(
          permissions
        );
      }

      for (const name of item.channels) {
        const exists = guild.channels.cache.find(
          c => c.name === name &&
          c.parentId === category.id &&
          c.type === ChannelType.GuildText
        );

        if (!exists) {
          await guild.channels.create({
            name,
            type: ChannelType.GuildText,
            parent: category.id
          });
        } else if (item.private) {
          await exists.lockPermissions();
        }
      }

      for (const name of item.voice || []) {
        const exists = guild.channels.cache.find(
          c => c.name === name &&
          c.parentId === category.id &&
          c.type === ChannelType.GuildVoice
        );

        if (!exists) {
          await guild.channels.create({
            name,
            type: ChannelType.GuildVoice,
            parent: category.id
          });
        } else if (item.private) {
          await exists.lockPermissions();
        }
      }
    }

    await interaction.editReply(
      '⚔️ BLACKORDER configurado com sucesso! ' +
      'Cargos, categorias e canais criados.'
    );

  } catch (error) {
    console.error(error);

    if (interaction.deferred) {
      await interaction.editReply(
        'Erro: ' + error.message
      );
    }
  } finally {
    configuring = false;
  }
});

async function start() {
  const rest = new REST({
    version: '10'
  }).setToken(TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(
      CLIENT_ID,
      GUILD_ID
    ),
    {
      body: [command.toJSON()]
    }
  );

  await client.login(TOKEN);
}

start().catch(error => {
  console.error(error);
  process.exit(1);
});
