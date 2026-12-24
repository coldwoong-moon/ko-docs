<!-- 원문: https://docs.astral.sh/uv/pip/inspection/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 환경 검사하기

## 설치된 패키지 나열하기

환경의 모든 패키지를 나열하려면 다음과 같이 합니다:

```console
$ uv pip list
```

패키지를 JSON 형식으로 나열하려면 다음과 같이 합니다:

```console
$ uv pip list --format json
```

환경의 모든 패키지를 `requirements.txt` 형식으로 나열하려면 다음과 같이 합니다:

```console
$ uv pip freeze
```

## 패키지 검사하기

설치된 패키지(예: `numpy`)에 대한 정보를 표시하려면 다음과 같이 합니다:

```console
$ uv pip show numpy
```

여러 패키지를 한 번에 검사할 수 있습니다.

## 환경 확인하기

여러 단계에 걸쳐 설치하면 요구 사항이 충돌하는 패키지들이 한 환경에 설치될 수 있습니다.

환경에 충돌이나 누락된 의존성이 있는지 확인하려면 다음과 같이 합니다:

```console
$ uv pip check
```
