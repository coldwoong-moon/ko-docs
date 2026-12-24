<!-- 원문: https://docs.astral.sh/ruff/rules/print-empty-string/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# print-empty-string (FURB105)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27print-empty-string%27%20OR%20FURB105)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fprint_empty_string.rs#L41" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

위치 인수로 불필요한 빈 문자열을 사용하거나 불필요한 `sep` 키워드 인수를 사용하는 `print` 호출을 검사합니다.

## 왜 나쁜가요?

위치 인수 없이 `print`를 호출하세요. 동등하면서도 더 간결합니다.

마찬가지로 항목을 하나 이하로 출력할 때는 구분할 항목이 없어 `sep` 키워드 인수(`print` 인수를 구분하는 문자열을 정의하는 데 사용)가 불필요하므로 생략할 수 있습니다.

## 예제

```python
print("")
```

다음과 같이 고칩니다.

```python
print()
```

## 수정 안전성

이 수정은 주석을 제거하거나, 유효한 구분자인지 알 수 없는 사용되지 않는 `sep` 키워드 인수를 제거하는 경우 안전하지 않은 것으로 표시됩니다. 이런 인수를 제거하면 인수의 평가를 건너뛰거나 `TypeError`를 숨겨 프로그램의 동작이 바뀔 수 있습니다.

## 참고 자료

- [Python 문서: `print`](https://docs.python.org/3/library/functions.html#print)
