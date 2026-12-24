<!-- 원문: https://docs.astral.sh/ruff/rules/missing-maxsplit-arg/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-maxsplit-arg (PLC0207)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-maxsplit-arg%27%20OR%20PLC0207)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fmissing_maxsplit_arg.rs#L45" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`maxsplit=1` 인수 없이 `str.split()` 또는 `str.rsplit()`의 첫 번째나 마지막 요소에 접근하는 것을 검사합니다.

## 왜 나쁜가요?

`maxsplit=1`을 전달하지 않고 `str.split()`이나 `str.rsplit()`을 호출하면 문자열의 모든 구분자에서 분할합니다. 결과의 첫 번째나 마지막 요소에만 접근한다면 한 번만 분할하는 것이 더 효율적입니다.

## 예제

```python
url = "www.example.com"
prefix = url.split(".")[0]
```

다음과 같이 고칩니다.

```python
url = "www.example.com"
prefix = url.split(".", maxsplit=1)[0]
```

마지막 요소에 접근하려면 `str.split()` 대신 `str.rsplit()`을 사용하세요.

```python
url = "www.example.com"
suffix = url.rsplit(".", maxsplit=1)[-1]
```

## 수정 안전성

`*args` 또는 `**kwargs` 인수가 포함된 `split()`/`rsplit()` 호출에 `maxsplit` 인수를 추가하면 인수가 중복될 수 있으므로, 이런 호출에 대한 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.
