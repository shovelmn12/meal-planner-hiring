import { useTranslation as usePayloadTranslation } from '@payloadcms/ui'
import { enTranslations } from '@payloadcms/translations/languages/en'
import { NestedKeysStripped } from '@payloadcms/translations'

import en from './en'
import de from './de'

export type CustomTranslationsObject = typeof translations.en & typeof enTranslations
export type CustomTranslationsKeys = NestedKeysStripped<CustomTranslationsObject>

const useTranslation = () => {
  return usePayloadTranslation<CustomTranslationsObject, CustomTranslationsKeys>()
}

export const translations = {
  en: {
    general: {
      myCustomKey: 'My custom english translation',
    },
    fields: {
      addLabel: 'Add!',
    },
  },
}

// export const translations = {
//   en: { ...en, test: 'This is a test string from custom en translation file.' },
//   de: de,
// }

export default useTranslation
