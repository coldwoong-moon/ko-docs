<!-- 원문: https://docs.pydantic.dev/2.14/integrations/linting/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

## Flake8 플러그인

프로젝트에서 Flake8을 사용한다면 [플러그인](https://pypi.org/project/flake8-pydantic/)을 사용할 수 있으며,
다음과 같이 설치할 수 있습니다:

```bash
pip install flake8-pydantic
```

이 플러그인이 제공하는 린트 에러는 `PYDXXX` 코드 네임스페이스에 속합니다. 원하지 않는 규칙을 무시하려면
Flake8 설정을 조정하면 됩니다:

```ini
[flake8]
extend-ignore = PYD001,PYD002
```
