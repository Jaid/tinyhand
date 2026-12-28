type KeyTransformer = PropertyKey | ReadonlyArray<PropertyKey>
type Expanded<Key extends PropertyKey> = object & Record<Key, unknown>

// Preserve optional fields from Wrap without promising required fields that a shorthand can’t supply.
type ForKeys<Key extends PropertyKey, Input, Options = Extract<Input, Expanded<Key>>>
  = [Key] extends [never] ? Record<never, never>
    : Input extends Options ? Input
    : Record<Key, Input> extends Options ? Options : Record<Key, Input>

type Normalized<Keys extends KeyTransformer, Input>
  = Keys extends PropertyKey ? ForKeys<Keys, Input>
    : Keys extends ReadonlyArray<PropertyKey> ? ForKeys<Keys[number], Input> : never

const hasKey = (input: unknown, key: PropertyKey) => input !== null && (typeof input === 'object' || typeof input === 'function') && Object.hasOwn(input, key)
function tinyhand<Input, Options>(transformer: (input: Input) => Options, input: Input): Options
function tinyhand<const Keys extends KeyTransformer, Input>(transformer: Keys, input: Input): Normalized<Keys, Input>
function tinyhand<Input>(transformer: ((input: Input) => unknown) | KeyTransformer, input: Input) {
  if (typeof transformer === 'function') {
    return transformer(input)
  }
  if (typeof transformer !== 'object') {
    return hasKey(input, transformer) ? input : {[transformer]: input}
  }
  if (transformer.length > 0 && transformer.every(key => hasKey(input, key))) {
    return input
  }
  return Object.fromEntries(transformer.map(key => [key, input]))
}
namespace tinyhand {
  export type Wrap<Key extends PropertyKey, Options extends Expanded<Key>> = Options | Options[Key]
}

export default tinyhand
