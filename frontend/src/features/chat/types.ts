export type ArtVariant = 'island' | 'mountain' | 'city'

export interface DestinationAttachment {
  kind: 'destination'
  name: string
  region: string
  art: ArtVariant
  bestTime: string
  budget: string
  flight: string
  tags: string[]
}

export interface ItineraryDay {
  day: number
  title: string
  items: string[]
}

export interface ItineraryAttachment {
  kind: 'itinerary'
  title: string
  days: ItineraryDay[]
}

export type Attachment = DestinationAttachment | ItineraryAttachment

export interface Message {
  id: string
  role: 'user' | 'assistant'
  text: string
  time: string
  attachment?: Attachment
}

export interface Conversation {
  id: string
  title: string
  preview: string
  updatedAt: string
  messages: Message[]
}
