<!-- 원문: https://docs.astral.sh/ruff/rules/sliced-integer-base-conversion/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# sliced-integer-base-conversion (FURB116)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27sliced-integer-base-conversion%27%20OR%20FURB116)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fsliced_integer_base_conversion.rs#L35" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

정수를 문자열로 변환하기 위해 `bin(...)[2:]`(또는 `hex`나 `oct`)을 사용하는지 검사합니다.

## 왜 나쁜가요?

정수를 진법 접두사가 없는 2진수, 16진수, 8진수 문자열로 변환할 때는 `bin`, `hex`, `oct` 함수 뒤에 슬라이스를 붙이는 것보다 f-문자열을 사용하는 것이 더 간결하고 읽기 쉽습니다.

## 예제

```python
print(bin(1337)[2:])
```

다음과 같이 고칩니다.

```python
print(f"{1337:b}")
```

## 수정 안전성

이 수정은 정수 리터럴에 대해서만 안전한 것으로 표시됩니다. 그 밖의 모든 경우는 프로그램의 런타임 동작을 바꾸거나 구문 오류를 일으킬 수 있으므로 표시 전용입니다. 정수 리터럴에 대한 수정도 표현식에 수정으로 제거될 주석이 포함되어 있으면 안전하지 않은 것으로 표시됩니다.
