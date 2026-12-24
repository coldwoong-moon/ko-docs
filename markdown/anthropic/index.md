<!-- 원문: https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/README.md | Anthropic SDK 2.25.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Python용 Anthropic SDK

[![PyPI version](https://img.shields.io/pypi/v/anthropic.svg)](https://pypi.org/project/anthropic/)

Python용 Anthropic SDK는 Python 애플리케이션에서 [Claude API](https://docs.anthropic.com/en/api/)에 접근할 수 있게 해 줍니다.

## 문서

전체 문서는 **[platform.claude.com/docs/en/api/sdks/python](https://platform.claude.com/docs/en/api/sdks/python)** 에서 볼 수 있습니다.

## 설치

```sh
pip install anthropic
```

`0.x` 릴리스에서 업그레이드하나요? [v1 마이그레이션 안내](migration.md)를 참고하세요.

## 시작하기

```python
import os
from anthropic import Anthropic

client = Anthropic(
    api_key=os.environ.get("ANTHROPIC_API_KEY"),  # This is the default and can be omitted
)

message = client.messages.create(
    max_tokens=1024,
    messages=[
        {
            "role": "user",
            "content": "Hello, Claude",
        }
    ],
    model="claude-opus-5-6",
)
print(message.content)
```

## 요구 사항

Python 3.10 이상

## 기여하기

[CONTRIBUTING.md](https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/CONTRIBUTING.md)를 참고하세요.

## 라이선스

이 프로젝트는 Apache License, Version 2.0에 따라 라이선스가 부여됩니다. 자세한 내용은 [LICENSE](https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/LICENSE) 파일을 참고하세요. MIT 라이선스에서 변경되기 전에 릴리스된 버전과 그 전에 병합된 서드파티 기여는 계속 MIT 라이선스를 따릅니다. [LICENSE-MIT](https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/LICENSE-MIT)를 참고하세요.
