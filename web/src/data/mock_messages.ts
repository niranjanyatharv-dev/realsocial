export const mockChats = [
  {
    id: 'chat_1',
    participants: [
      { id: 'usr_builder_1', name: 'Rohan Sharma (Builder)', avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=150&auto=format&fit=crop' },
      { id: 'usr_3', name: 'Amit Kumar', avatarUrl: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=150&auto=format&fit=crop' }
    ],
    lastMessage: 'Let me know if you want to schedule a site visit.',
    updatedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    unreadCount: 2,
    messages: [
      { id: 'm1', senderId: 'usr_builder_1', content: 'Hi Amit, thanks for showing interest in SkyHills.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() },
      { id: 'm2', senderId: 'usr_3', content: 'Hello! Yes, is the 3BHK corner unit still available?', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 1.5).toISOString() },
      { id: 'm3', senderId: 'usr_builder_1', content: 'Yes it is. Let me know if you want to schedule a site visit.', timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
    ]
  },
  {
    id: 'chat_2',
    participants: [
      { id: 'usr_designer_1', name: 'Priya Designs', avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop' },
      { id: 'usr_3', name: 'Amit Kumar', avatarUrl: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=150&auto=format&fit=crop' }
    ],
    lastMessage: 'I will send the quotes by tomorrow evening.',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    unreadCount: 0,
    messages: [
      { id: 'm4', senderId: 'usr_3', content: 'Hey Priya, loved your portfolio on the marketplace.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
      { id: 'm5', senderId: 'usr_designer_1', content: 'Thank you Amit! Happy to help you with your new flat.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString() },
      { id: 'm6', senderId: 'usr_designer_1', content: 'I will send the quotes by tomorrow evening.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString() },
    ]
  },
  {
    id: 'chat_3',
    participants: [
      { id: 'usr_agent_2', name: 'MagicBricks Support', avatarUrl: 'https://images.unsplash.com/photo-1551218808-94e220e084d1?q=80&w=150&auto=format&fit=crop' },
      { id: 'usr_3', name: 'Amit Kumar', avatarUrl: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=150&auto=format&fit=crop' }
    ],
    lastMessage: 'Your home loan application has been approved in principle.',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    unreadCount: 1,
    messages: [
      { id: 'm7', senderId: 'usr_agent_2', content: 'Your home loan application has been approved in principle. Please upload the remaining KYC docs.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString() },
    ]
  }
];
