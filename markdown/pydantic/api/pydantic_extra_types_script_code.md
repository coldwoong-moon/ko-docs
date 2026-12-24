<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_script_code/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 문자 체계 코드

<a id="pydantic_extra_types.script_code"></a>

[ISO 15924](https://en.wikipedia.org/wiki/ISO_15924)를 기반으로 하는 문자 체계 정의입니다.

## `ISO_15924` {#pydantic_extra_types.script_code.ISO_15924}

기반 클래스: `str`

ISO_15924는 [ISO 15924](https://en.wikipedia.org/wiki/ISO_15924) 형식의 문자 체계를 파싱합니다.

```py
from pydantic import BaseModel

from pydantic_extra_types.language_code import ISO_15924

class Script(BaseModel):
    alpha_4: ISO_15924

script = Script(alpha_4='Java')
print(lang)
# > script='Java'
```
