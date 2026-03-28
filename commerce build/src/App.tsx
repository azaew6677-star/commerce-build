import { useState } from 'react';

interface MessageNode {
  id: string;
  type: 'text' | 'button' | 'image' | 'input';
  content: string;
  buttons?: ButtonOption[];
  imageUrl?: string;
  userInput?: boolean;
  nextNodeId?: string;
}

interface ButtonOption {
  id: string;
  label: string;
  action: string;
  nextNodeId?: string;
}

interface BotCommand {
  id: string;
  command: string;
  description: string;
  startNodeId: string;
}

interface BotConfig {
  name: string;
  username: string;
  description: string;
  avatar: string;
}

const initialMessages: Record<string, MessageNode> = {
  'start': {
    id: 'start',
    type: 'text',
    content: 'Привет! 👋 Добро пожаловать в нашего бота!\n\nЯ помогу вам с различными задачами. Выберите действие:',
    buttons: [
      { id: 'btn1', label: '📦 Услуги', action: 'services', nextNodeId: 'services' },
      { id: 'btn2', label: '💰 Цены', action: 'prices', nextNodeId: 'prices' },
      { id: 'btn3', label: '📞 Контакты', action: 'contacts', nextNodeId: 'contacts' },
    ],
  },
  'services': {
    id: 'services',
    type: 'text',
    content: 'Наши услуги:\n\n✅ Разработка ботов\n✅ Интеграции с API\n✅ Автоматизация процессов\n✅ Техническая поддержка',
    buttons: [
      { id: 'btn4', label: '🔙 Назад', action: 'back', nextNodeId: 'start' },
      { id: 'btn5', label: '📝 Заказать', action: 'order', nextNodeId: 'order' },
    ],
  },
  'prices': {
    id: 'prices',
    type: 'text',
    content: '💰 Прайс-лист:\n\n• Простой бот: от 5000₽\n• Бот с интеграцией: от 15000₽\n• Сложная система: от 50000₽\n\nТочная стоимость зависит от ТЗ.',
    buttons: [
      { id: 'btn6', label: '🔙 Назад', action: 'back', nextNodeId: 'start' },
    ],
  },
  'contacts': {
    id: 'contacts',
    type: 'text',
    content: '📞 Наши контакты:\n\n📧 Email: info@botbuilder.ru\n📱 Telegram: @support\n🌐 Сайт: botbuilder.ru\n\nРаботаем ежедневно 9:00-21:00',
    buttons: [
      { id: 'btn7', label: '🔙 Назад', action: 'back', nextNodeId: 'start' },
    ],
  },
  'order': {
    id: 'order',
    type: 'input',
    content: 'Отлично! 🎉\n\nОпишите, какой бот вам нужен? Расскажите о ваших требованиях:',
    userInput: true,
    buttons: [
      { id: 'btn8', label: '🔙 Назад', action: 'back', nextNodeId: 'start' },
    ],
  },
};

const initialCommands: BotCommand[] = [
  { id: 'cmd1', command: '/start', description: 'Запустить бота', startNodeId: 'start' },
  { id: 'cmd2', command: '/help', description: 'Помощь', startNodeId: 'start' },
  { id: 'cmd3', command: '/services', description: 'Наши услуги', startNodeId: 'services' },
  { id: 'cmd4', command: '/prices', description: 'Прайс-лист', startNodeId: 'prices' },
];

const initialBotConfig: BotConfig = {
  name: 'MyBot',
  username: '@mybot',
  description: 'Полезный бот для ваших задач',
  avatar: '🤖',
};

export function App() {
  const [activeTab, setActiveTab] = useState<'builder' | 'commands' | 'settings' | 'preview'>('builder');
  const [messages, setMessages] = useState<Record<string, MessageNode>>(initialMessages);
  const [commands, setCommands] = useState<BotCommand[]>(initialCommands);
  const [botConfig, setBotConfig] = useState<BotConfig>(initialBotConfig);
  const [selectedNode, setSelectedNode] = useState<string | null>('start');
  const [previewMessage, setPreviewMessage] = useState<string | null>(null);
  const [previewHistory, setPreviewHistory] = useState<string[]>([]);
  const [userInput, setUserInput] = useState('');
  const [showAddNode, setShowAddNode] = useState(false);
  const [newNodeType, setNewNodeType] = useState<'text' | 'button' | 'image' | 'input'>('text');
  const [newNodeContent, setNewNodeContent] = useState('');

  const addMessageNode = () => {
    const newId = `node_${Date.now()}`;
    const newNode: MessageNode = {
      id: newId,
      type: newNodeType,
      content: newNodeContent || 'Новое сообщение',
      buttons: newNodeType === 'button' ? [] : undefined,
      userInput: newNodeType === 'input',
    };
    setMessages(prev => ({ ...prev, [newId]: newNode }));
    setShowAddNode(false);
    setNewNodeContent('');
    setSelectedNode(newId);
  };

  const updateMessageNode = (nodeId: string, updates: Partial<MessageNode>) => {
    setMessages(prev => ({
      ...prev,
      [nodeId]: { ...prev[nodeId], ...updates },
    }));
  };

  const deleteMessageNode = (nodeId: string) => {
    const newMessages = { ...messages };
    delete newMessages[nodeId];
    setMessages(newMessages);
    if (selectedNode === nodeId) {
      setSelectedNode(null);
    }
  };

  const addButtonToNode = (nodeId: string) => {
    const node = messages[nodeId];
    const newButton: ButtonOption = {
      id: `btn_${Date.now()}`,
      label: 'Новая кнопка',
      action: 'custom',
      nextNodeId: undefined,
    };
    updateMessageNode(nodeId, {
      buttons: [...(node.buttons || []), newButton],
    });
  };

  const updateButton = (nodeId: string, buttonId: string, updates: Partial<ButtonOption>) => {
    const node = messages[nodeId];
    const updatedButtons = node.buttons?.map(btn =>
      btn.id === buttonId ? { ...btn, ...updates } : btn
    );
    updateMessageNode(nodeId, { buttons: updatedButtons });
  };

  const deleteButton = (nodeId: string, buttonId: string) => {
    const node = messages[nodeId];
    const updatedButtons = node.buttons?.filter(btn => btn.id !== buttonId);
    updateMessageNode(nodeId, { buttons: updatedButtons });
  };

  const addCommand = () => {
    const newCommand: BotCommand = {
      id: `cmd_${Date.now()}`,
      command: '/new',
      description: 'Новая команда',
      startNodeId: 'start',
    };
    setCommands(prev => [...prev, newCommand]);
  };

  const updateCommand = (commandId: string, updates: Partial<BotCommand>) => {
    setCommands(prev =>
      prev.map(cmd => (cmd.id === commandId ? { ...cmd, ...updates } : cmd))
    );
  };

  const deleteCommand = (commandId: string) => {
    setCommands(prev => prev.filter(cmd => cmd.id !== commandId));
  };

  const handlePreviewClick = (button: ButtonOption) => {
    if (button.nextNodeId && messages[button.nextNodeId]) {
      const nextNode = messages[button.nextNodeId];
      setPreviewMessage(nextNode.content);
      setPreviewHistory(prev => [...prev, nextNode.content]);
      
      if (nextNode.buttons) {
        // Buttons will be rendered based on the current node
      }
    }
  };

  const resetPreview = () => {
    const startNode = messages['start'];
    setPreviewMessage(startNode?.content || 'Бот не настроен');
    setPreviewHistory([startNode?.content || 'Бот не настроен']);
  };

  const getCurrentPreviewNode = (): MessageNode | null => {
    if (!previewMessage) return null;
    
    // Find the node that matches the current preview message
    return Object.values(messages).find(node => node.content === previewMessage) || null;
  };

  const handleUserInputSubmit = () => {
    if (userInput.trim()) {
      setPreviewHistory(prev => [...prev, `👤 Вы: ${userInput}`]);
      setPreviewMessage('Спасибо! Ваше сообщение отправлено. Наш менеджер свяжется с вами в ближайшее время.');
      setUserInput('');
    }
  };

  const nodeTypes = [
    { value: 'text', label: 'Текст', icon: '📝' },
    { value: 'button', label: 'Кнопки', icon: '🔘' },
    { value: 'image', label: 'Изображение', icon: '🖼️' },
    { value: 'input', label: 'Ввод данных', icon: '⌨️' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">BotBuilder</h1>
                <p className="text-xs text-slate-400">Конструктор Telegram ботов</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Опубликовать
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-slate-800/30 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1">
            {[
              { id: 'builder', label: 'Конструктор', icon: '🏗️' },
              { id: 'commands', label: 'Команды', icon: '⚡' },
              { id: 'settings', label: 'Настройки', icon: '⚙️' },
              { id: 'preview', label: 'Предпросмотр', icon: '👁️' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-slate-400 hover:text-slate-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Builder Tab */}
        {activeTab === 'builder' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Nodes List */}
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-white">Сообщения</h2>
                  <button
                    onClick={() => setShowAddNode(true)}
                    className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                </div>
                <div className="space-y-2">
                  {Object.values(messages).map(node => (
                    <button
                      key={node.id}
                      onClick={() => setSelectedNode(node.id)}
                      className={`w-full p-3 rounded-lg text-left transition-colors ${
                        selectedNode === node.id
                          ? 'bg-blue-600/20 border border-blue-500'
                          : 'bg-slate-700/50 hover:bg-slate-700 border border-slate-600'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">
                          {node.type === 'text' && '📝'}
                          {node.type === 'button' && '🔘'}
                          {node.type === 'image' && '🖼️'}
                          {node.type === 'input' && '⌨️'}
                        </span>
                        <span className="text-white text-sm truncate flex-1">
                          {node.content.substring(0, 30)}...
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
                <h3 className="text-sm font-medium text-slate-400 mb-3">Статистика</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-700/50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-blue-400">{Object.keys(messages).length}</div>
                    <div className="text-xs text-slate-400">Сообщений</div>
                  </div>
                  <div className="bg-slate-700/50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-green-400">{commands.length}</div>
                    <div className="text-xs text-slate-400">Команд</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Node Editor */}
            <div className="lg:col-span-2">
              {selectedNode && messages[selectedNode] ? (
                <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-white">Редактирование сообщения</h2>
                    <button
                      onClick={() => deleteMessageNode(selectedNode)}
                      className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                    >
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  {/* Node Type */}
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Тип сообщения</label>
                    <div className="flex gap-2">
                      {nodeTypes.map(type => (
                        <button
                          key={type.value}
                          onClick={() => updateMessageNode(selectedNode, { type: type.value as MessageNode['type'] })}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            messages[selectedNode].type === type.value
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                          }`}
                        >
                          <span className="mr-1">{type.icon}</span>
                          {type.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Content */}
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Текст сообщения</label>
                    <textarea
                      value={messages[selectedNode].content}
                      onChange={(e) => updateMessageNode(selectedNode, { content: e.target.value })}
                      rows={4}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 resize-none"
                      placeholder="Введите текст сообщения..."
                    />
                  </div>

                  {/* Buttons Editor */}
                  {(messages[selectedNode].type === 'text' || messages[selectedNode].type === 'button') && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-medium text-slate-400">Кнопки</label>
                        <button
                          onClick={() => addButtonToNode(selectedNode)}
                          className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          Добавить
                        </button>
                      </div>
                      <div className="space-y-3">
                        {messages[selectedNode].buttons?.map((button) => (
                          <div key={button.id} className="bg-slate-700/50 rounded-lg p-3 space-y-3">
                            <div className="flex gap-3">
                              <input
                                type="text"
                                value={button.label}
                                onChange={(e) => updateButton(selectedNode, button.id, { label: e.target.value })}
                                className="flex-1 bg-slate-600 border border-slate-500 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                                placeholder="Текст кнопки"
                              />
                              <select
                                value={button.nextNodeId || ''}
                                onChange={(e) => updateButton(selectedNode, button.id, { nextNodeId: e.target.value || undefined })}
                                className="bg-slate-600 border border-slate-500 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                              >
                                <option value="">Переход к...</option>
                                {Object.values(messages).map(node => (
                                  <option key={node.id} value={node.id}>
                                    {node.content.substring(0, 20)}...
                                  </option>
                                ))}
                              </select>
                              <button
                                onClick={() => deleteButton(selectedNode, button.id)}
                                className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                              >
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        ))}
                        {(!messages[selectedNode].buttons || messages[selectedNode].buttons.length === 0) && (
                          <p className="text-sm text-slate-500 text-center py-4">Нет кнопок. Добавьте первую кнопку!</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* User Input Toggle */}
                  {messages[selectedNode].type === 'input' && (
                    <div>
                      <label className="flex items-center gap-2 text-sm text-slate-400">
                        <input
                          type="checkbox"
                          checked={messages[selectedNode].userInput || false}
                          onChange={(e) => updateMessageNode(selectedNode, { userInput: e.target.checked })}
                          className="rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                        />
                        Требовать ввод от пользователя
                      </label>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-12 text-center">
                  <div className="text-6xl mb-4">👈</div>
                  <h3 className="text-xl font-semibold text-white mb-2">Выберите сообщение</h3>
                  <p className="text-slate-400">Выберите сообщение из списка слева для редактирования</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Commands Tab */}
        {activeTab === 'commands' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-white">Команды бота</h2>
                <button
                  onClick={addCommand}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Добавить команду
                </button>
              </div>

              <div className="space-y-4">
                {commands.map(command => (
                  <div key={command.id} className="bg-slate-700/50 rounded-lg p-4 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Команда</label>
                        <input
                          type="text"
                          value={command.command}
                          onChange={(e) => updateCommand(command.id, { command: e.target.value })}
                          className="w-full bg-slate-600 border border-slate-500 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                          placeholder="/command"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Описание</label>
                        <input
                          type="text"
                          value={command.description}
                          onChange={(e) => updateCommand(command.id, { description: e.target.value })}
                          className="w-full bg-slate-600 border border-slate-500 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                          placeholder="Описание команды"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Начальный узел</label>
                        <select
                          value={command.startNodeId}
                          onChange={(e) => updateCommand(command.id, { startNodeId: e.target.value })}
                          className="w-full bg-slate-600 border border-slate-500 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                        >
                          {Object.values(messages).map(node => (
                            <option key={node.id} value={node.id}>
                              {node.content.substring(0, 25)}...
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        onClick={() => deleteCommand(command.id)}
                        className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Удалить
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Menu Preview */}
              <div className="mt-8 pt-6 border-t border-slate-700">
                <h3 className="text-sm font-medium text-slate-400 mb-4">Предпросмотр меню команд</h3>
                <div className="bg-slate-900 rounded-lg p-4 font-mono text-sm">
                  {commands.map(cmd => (
                    <div key={cmd.id} className="flex gap-4 py-2 border-b border-slate-800 last:border-0">
                      <span className="text-blue-400">{cmd.command}</span>
                      <span className="text-slate-400">- {cmd.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-6 space-y-6">
              <h2 className="text-lg font-semibold text-white">Настройки бота</h2>

              {/* Avatar */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Аватар бота</label>
                <div className="flex items-center gap-4">
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-4xl">
                    {botConfig.avatar}
                  </div>
                  <input
                    type="text"
                    value={botConfig.avatar}
                    onChange={(e) => setBotConfig(prev => ({ ...prev, avatar: e.target.value }))}
                    className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                    placeholder="Эмодзи или URL"
                  />
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Название бота</label>
                <input
                  type="text"
                  value={botConfig.name}
                  onChange={(e) => setBotConfig(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                  placeholder="MyBot"
                />
              </div>

              {/* Username */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Username</label>
                <input
                  type="text"
                  value={botConfig.username}
                  onChange={(e) => setBotConfig(prev => ({ ...prev, username: e.target.value }))}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                  placeholder="@mybot"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Описание</label>
                <textarea
                  value={botConfig.description}
                  onChange={(e) => setBotConfig(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 resize-none"
                  placeholder="Описание бота"
                />
              </div>

              {/* Token */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Bot Token</label>
                <input
                  type="password"
                  value="1234567890:ABCdefGHIjklMNOpqrsTUVwxyz"
                  readOnly
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-slate-400 focus:outline-none"
                />
                <p className="text-xs text-slate-500 mt-1">Получите токен у @BotFather</p>
              </div>

              {/* Save Button */}
              <div className="pt-4">
                <button className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors">
                  Сохранить настройки
                </button>
              </div>
            </div>

            {/* API Info */}
            <div className="mt-6 bg-slate-800/50 rounded-xl border border-slate-700 p-6">
              <h3 className="text-sm font-medium text-slate-400 mb-4">Информация для разработчиков</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-slate-700">
                  <span className="text-slate-400">Webhook URL</span>
                  <span className="text-blue-400 font-mono">https://api.botbuilder.ru/webhook/...</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-700">
                  <span className="text-slate-400">API Endpoint</span>
                  <span className="text-blue-400 font-mono">https://api.botbuilder.ru/v1/bots/...</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-400">Status</span>
                  <span className="text-green-400">● Активен</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Preview Tab */}
        {activeTab === 'preview' && (
          <div className="max-w-md mx-auto">
            <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">Предпросмотр бота</h2>
                <button
                  onClick={resetPreview}
                  className="text-sm text-blue-400 hover:text-blue-300"
                >
                  Сбросить
                </button>
              </div>

              {/* Phone Frame */}
              <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-700">
                {/* Header */}
                <div className="bg-slate-800 px-4 py-3 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-xl">
                    {botConfig.avatar}
                  </div>
                  <div>
                    <div className="text-white font-medium text-sm">{botConfig.name}</div>
                    <div className="text-slate-400 text-xs">bot</div>
                  </div>
                </div>

                {/* Messages */}
                <div className="p-4 space-y-4 min-h-80 max-h-96 overflow-y-auto">
                  {/* Bot Avatar Indicator */}
                  <div className="flex gap-2">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-sm flex-shrink-0">
                      {botConfig.avatar}
                    </div>
                    <div className="bg-slate-700 rounded-2xl rounded-tl-none px-4 py-2 max-w-xs">
                      <p className="text-white text-sm whitespace-pre-line">
                        {previewMessage || 'Нажмите /start для начала'}
                      </p>
                    </div>
                  </div>

                  {/* User messages from history */}
                  {previewHistory.slice(1).map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.startsWith('👤') ? 'justify-end' : 'justify-start'}`}>
                      {msg.startsWith('👤') ? (
                        <div className="bg-blue-600 rounded-2xl rounded-tr-none px-4 py-2 max-w-xs">
                          <p className="text-white text-sm">{msg.replace('👤 Вы: ', '')}</p>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-sm flex-shrink-0">
                            {botConfig.avatar}
                          </div>
                          <div className="bg-slate-700 rounded-2xl rounded-tl-none px-4 py-2 max-w-xs">
                            <p className="text-white text-sm whitespace-pre-line">{msg}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}

                  {/* User Input Field */}
                  {getCurrentPreviewNode()?.userInput && (
                    <div className="pt-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={userInput}
                          onChange={(e) => setUserInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleUserInputSubmit()}
                          className="flex-1 bg-slate-700 border border-slate-600 rounded-full px-4 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                          placeholder="Введите сообщение..."
                        />
                        <button
                          onClick={handleUserInputSubmit}
                          className="p-2 bg-blue-600 hover:bg-blue-700 rounded-full transition-colors"
                        >
                          <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Buttons */}
                {(() => {
                  const currentNode = getCurrentPreviewNode();
                  if (currentNode?.buttons && currentNode.buttons.length > 0 && !currentNode.userInput) {
                    return (
                      <div className="p-4 border-t border-slate-700">
                        <div className="grid grid-cols-1 gap-2">
                          {currentNode.buttons.map(button => (
                            <button
                              key={button.id}
                              onClick={() => handlePreviewClick(button)}
                              className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors"
                            >
                              {button.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  return null;
                })()}

                {/* Input Area */}
                {(() => {
                  const currentNode = getCurrentPreviewNode();
                  if (!currentNode?.userInput) {
                    return (
                      <div className="p-4 border-t border-slate-700">
                        <div className="flex items-center gap-3">
                          <button className="p-2 text-slate-400 hover:text-slate-300">
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </button>
                          <div className="flex-1 bg-slate-700 rounded-full px-4 py-2 text-slate-400 text-sm">
                            Сообщение...
                          </div>
                          <button className="p-2 text-slate-400 hover:text-slate-300">
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>

              {/* Quick Commands */}
              <div className="mt-4">
                <p className="text-xs text-slate-400 mb-2">Быстрые команды:</p>
                <div className="flex flex-wrap gap-2">
                  {commands.slice(0, 4).map(cmd => (
                    <button
                      key={cmd.id}
                      onClick={() => {
                        const node = messages[cmd.startNodeId];
                        if (node) {
                          setPreviewMessage(node.content);
                          setPreviewHistory([node.content]);
                        }
                      }}
                      className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-blue-400 text-xs rounded-full transition-colors"
                    >
                      {cmd.command}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Add Node Modal */}
      {showAddNode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowAddNode(false)} />
          <div className="relative bg-slate-800 rounded-xl border border-slate-700 p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-white mb-4">Добавить сообщение</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Тип сообщения</label>
                <div className="grid grid-cols-2 gap-2">
                  {nodeTypes.map(type => (
                    <button
                      key={type.value}
                      onClick={() => setNewNodeType(type.value as typeof newNodeType)}
                      className={`p-3 rounded-lg text-sm font-medium transition-colors ${
                        newNodeType === type.value
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      }`}
                    >
                      <span className="block text-2xl mb-1">{type.icon}</span>
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Текст сообщения</label>
                <textarea
                  value={newNodeContent}
                  onChange={(e) => setNewNodeContent(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 resize-none"
                  placeholder="Введите текст..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowAddNode(false)}
                  className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-colors"
                >
                  Отмена
                </button>
                <button
                  onClick={addMessageNode}
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                >
                  Создать
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
