<!-- 원문: https://docs.astral.sh/uv/reference/policies/python/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# Python 지원

## Python 버전

uv는 다음 Python 버전을 Tier 1로 지원합니다:

- 3.10
- 3.11
- 3.12
- 3.13
- 3.14
- 3.15

[플랫폼](platforms.md)과 마찬가지로 Tier 1 지원은 "작동이 보장됨"으로 생각할 수 있습니다. uv는 이 버전들에 대해
지속적으로 테스트됩니다.

uv는 다음을 Tier 2로 지원합니다:

- 3.6
- 3.7
- 3.8
- 3.9

uv는 이 버전들에서 "작동할 것으로 예상"됩니다. uv는 이 버전들에 대해 테스트되지만, 이 버전들은
[수명 종료](https://devguide.python.org/versions/)에 도달하여 더 이상 보안 수정을 받지 않습니다. 이 버전들의 사용은
권장하지 않습니다.

uv는 3.6 이전의 Python 버전에서는 작동하지 않습니다.

## Python 구현

uv는 다음 Python 구현을 Tier 1로 지원합니다:

- CPython

[플랫폼](platforms.md)과 마찬가지로 Tier 1 지원은 "작동이 보장됨"으로 생각할 수 있습니다. uv는 이 구현들의 관리되는
설치를 지원하며, 빌드는 Astral이 유지 관리합니다.

uv는 다음을 Tier 2로 지원합니다:

- PyPy
- GraalPy
- Pyodide

uv는 이 구현들에서 "작동할 것으로 예상"됩니다. uv는 이 Python 구현들의 관리되는 설치도 지원하지만, 빌드는 Astral이 유지
관리하지 않습니다.

uv는 다음을 Tier 3으로 지원합니다:

- Pyston

uv는 이 구현들에서 "작동해야" 하지만 안정성은 다를 수 있습니다.
