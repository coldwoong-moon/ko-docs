<!-- 원문: https://docs.astral.sh/ruff/rules/if-key-in-dict-del/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# if-key-in-dict-del (RUF051)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27if-key-in-dict-del%27%20OR%20RUF051)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fif_key_in_dict_del.rs#L35" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

`if key in dictionary: del dictionary[key]`를 검사합니다.

## 왜 나쁜가요?

딕셔너리에서 키-값 쌍을 제거할 때는 `.pop(..., None)`을 사용하는 것이 더 간결합니다.

## 예제

```python
dictionary = {}
if key in dictionary:
    del dictionary[key]
```

다음과 같이 고칩니다.

```python
dictionary = {}
dictionary.pop(key, None)
```

## 수정 안전성

이 규칙의 수정은 if 문에 주석이 포함된 경우를 제외하고 안전한 것으로 표시됩니다.
