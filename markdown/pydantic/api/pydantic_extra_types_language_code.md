<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_language_code/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 언어

<a id="pydantic_extra_types.language_code"></a>

[ISO 639-3](https://en.wikipedia.org/wiki/ISO_639-3)과 [ISO 639-5](https://en.wikipedia.org/wiki/ISO_639-5)를 기반으로 하는 언어 정의입니다.

## `LanguageInfo` {#pydantic_extra_types.language_code.LanguageInfo}

`dataclass`

```python
LanguageInfo(alpha2: Union[str, None], alpha3: str, name: str)
```

LanguageInfo는 언어 정보를 담는 데이터클래스입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `alpha2` | `Union[str, None]` | [ISO 639-1 alpha-2](https://en.wikipedia.org/wiki/ISO_639-1) 형식의 언어 코드입니다. | *필수* |
| `alpha3` | `str` | [ISO 639-3 alpha-3](https://en.wikipedia.org/wiki/ISO_639-3) 형식의 언어 코드입니다. | *필수* |
| `name` | `str` | 언어 이름입니다. | *필수* |

소스 코드: [`pydantic_extra_types/language_code.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/language_code.py)

## `LanguageAlpha2` {#pydantic_extra_types.language_code.LanguageAlpha2}

기반 클래스: `str`

LanguageAlpha2는 [ISO 639-1 alpha-2](https://en.wikipedia.org/wiki/ISO_639-1) 형식의 언어 코드를 파싱합니다.

```py
from pydantic import BaseModel

from pydantic_extra_types.language_code import LanguageAlpha2

class Movie(BaseModel):
    audio_lang: LanguageAlpha2
    subtitles_lang: LanguageAlpha2

movie = Movie(audio_lang='de', subtitles_lang='fr')
print(movie)
# > audio_lang='de' subtitles_lang='fr'
```

### `alpha3` {#pydantic_extra_types.language_code.LanguageAlpha2.alpha3}

`property`

```python
alpha3: str
```

[ISO 639-3 alpha-3](https://en.wikipedia.org/wiki/ISO_639-3) 형식의 언어 코드입니다.

### `name` {#pydantic_extra_types.language_code.LanguageAlpha2.name}

`property`

```python
name: str
```

언어 이름입니다.

## `LanguageName` {#pydantic_extra_types.language_code.LanguageName}

기반 클래스: `str`

LanguageName은 [ISO 639-3 표준](https://en.wikipedia.org/wiki/ISO_639-3) 형식에 나열된 언어 이름을 파싱합니다.

```py
from pydantic import BaseModel

from pydantic_extra_types.language_code import LanguageName

class Movie(BaseModel):
    audio_lang: LanguageName
    subtitles_lang: LanguageName

movie = Movie(audio_lang='Dutch', subtitles_lang='Mandarin Chinese')
print(movie)
# > audio_lang='Dutch' subtitles_lang='Mandarin Chinese'
```

### `alpha2` {#pydantic_extra_types.language_code.LanguageName.alpha2}

`property`

```python
alpha2: Union[str, None]
```

[ISO 639-1 alpha-2](https://en.wikipedia.org/wiki/ISO_639-1) 형식의 언어 코드입니다. 모든 언어에 존재하지는 않습니다.

### `alpha3` {#pydantic_extra_types.language_code.LanguageName.alpha3}

`property`

```python
alpha3: str
```

[ISO 639-3 alpha-3](https://en.wikipedia.org/wiki/ISO_639-3) 형식의 언어 코드입니다.

## `ISO639_3` {#pydantic_extra_types.language_code.ISO639_3}

기반 클래스: `str`

ISO639_3은 [ISO 639-3 alpha-3](https://en.wikipedia.org/wiki/ISO_639-3_alpha-3) 형식의 언어를 파싱합니다.

```py
from pydantic import BaseModel

from pydantic_extra_types.language_code import ISO639_3

class Language(BaseModel):
    alpha_3: ISO639_3

lang = Language(alpha_3='ssr')
print(lang)
# > alpha_3='ssr'
```

## `ISO639_5` {#pydantic_extra_types.language_code.ISO639_5}

기반 클래스: `str`

ISO639_5는 [ISO 639-5 alpha-3](https://en.wikipedia.org/wiki/ISO_639-5_alpha-3) 형식의 언어를 파싱합니다.

```py
from pydantic import BaseModel

from pydantic_extra_types.language_code import ISO639_5

class Language(BaseModel):
    alpha_3: ISO639_5

lang = Language(alpha_3='gem')
print(lang)
# > alpha_3='gem'
```
