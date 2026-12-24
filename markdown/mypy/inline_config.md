<!-- 원문: https://mypy.readthedocs.io/en/stable/inline_config.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 인라인 설정

Mypy는 `# mypy:` 주석을 사용하여 파일 안에서 파일별 설정 옵션을 설정하는 것을 지원합니다. 예를 들면 다음과 같습니다.

```python
# mypy: disallow-any-generics
```

인라인 설정 주석은 다른 모든 설정 메커니즘보다 우선합니다.

## 설정 주석 형식

플래그는 [설정 파일 플래그](config_file.md#config-file)에 대응하지만 밑줄 대신 하이픈을 쓸 수 있습니다.

값은 `=`로 지정하지만 `= True`는 생략할 수 있습니다.

```python
# mypy: disallow-any-generics
# mypy: always-true=FOO
```

여러 플래그는 쉼표로 구분하거나 서로 다른 줄에 둘 수 있습니다. 옵션 값에 쉼표를 포함하려면 값을 따옴표 안에 넣으세요.

```python
# mypy: disallow-untyped-defs, always-false="FOO,BAR"
```

설정 파일에서와 마찬가지로, 불리언 값을 받는 옵션은 이름에 `no-`를 붙이거나 (해당하는 경우) 접두사를 `disallow`에서 `allow`로(또는 그 반대로) 바꾸어 반전할 수 있습니다.

```python
# mypy: allow-untyped-defs, no-strict-optional
```
