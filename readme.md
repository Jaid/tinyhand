# tinyhand

Let callers pass a shorthand value or a full options object. Normalize both forms without any runtime dependencies.

## One key

`tinyhand.Wrap<'name', Options>` accepts either `Options` or `Options['name']`. Make the other properties optional if you want both forms to normalize to `Options`.

```ts
import tinyhand from 'tinyhand'

type Options = {
  age?: number
  name: string
}

const normalize = (input: tinyhand.Wrap<'name', Options>) => tinyhand('name', input)

normalize('Ada') // {name: 'Ada'}
normalize({age: 36, name: 'Ada'}) // the original object
```

The shorthand can itself be an object. Only objects and functions with the requested **own** property pass through unchanged. Keys are literal strings, numbers or symbols. Checking for a key doesn’t invoke getters, and an own property with the value `undefined` still counts.

## Multiple keys

Pass an array to use the same value for several options. If even one key is missing, the **entire input** becomes the value of every key. An empty key list returns `{}`.

```ts
import tinyhand from 'tinyhand'

const keys = ['text', 'code'] as const
tinyhand(keys, 'gray') // {text: 'gray', code: 'gray'}
tinyhand(keys, {text: 'black', code: 'gray'}) // the original object
```

## Custom transformer

Pass a function to bypass key detection. It receives the input and its return value becomes the result.

```ts
import tinyhand from 'tinyhand'

tinyhand(id => ({id, name: `User ${id}`}), 42) // {id: 42, name: 'User 42'}
```
