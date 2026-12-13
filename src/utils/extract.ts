import { XMLParser } from 'fast-xml-parser'

export interface ExtractResults {
  websearch?: WebsearchExtractResults
  knowledge?: KnowledgeExtractResults
}

export interface WebsearchExtractResults {
  question: string[]
  links?: string[]
}

export interface KnowledgeExtractResults {
  rewrite: string
  question: string[]
}

/**
 * 从带有XML标签的文本中提取信息
 * @public
 * @param {string} text 包含XML标签的文本
 * @returns {ExtractResults} 提取的信息对象
 * @throws
 */
export const extractInfoFromXML = (text: string): ExtractResults => {
  // This is a small internal reply format from a remote model, not an arbitrary XML document.
  if (text.length > 65_536 || /<!\s*(?:DOCTYPE|ENTITY)\b/i.test(text)) {
    throw new Error('Unsupported intent-analysis response')
  }
  const parser = new XMLParser({
    parseTagValue: false,
    isArray: name => {
      return name === 'question' || name === 'links'
    }
  })
  return parser.parse(text)
}
