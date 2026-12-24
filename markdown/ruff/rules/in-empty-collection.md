<!-- 원문: https://docs.astral.sh/ruff/rules/in-empty-collection/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# in-empty-collection (RUF060)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27in-empty-collection%27%20OR%20RUF060)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fin_empty_collection.rs#L28" target="_blank">소스 보기</a>
</small>

## 하는 일

빈 컬렉션(`list`, `tuple`, `set`, `dict` 등)에 대한 멤버십 검사를 찾습니다.

## 왜 나쁜가요?

컬렉션이 항상 비어 있다면 이 검사는 불필요하므로 제거할 수 있습니다.

## 예제

```python
if 1 not in set():
    print("got it!")
```

다음과 같이 고칩니다.

```python
print("got it!")
```
