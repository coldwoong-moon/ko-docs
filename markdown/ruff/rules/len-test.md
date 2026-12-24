<!-- 원문: https://docs.astral.sh/ruff/rules/len-test/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# len-test (PLC1802)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27len-test%27%20OR%20PLC1802)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Flen_test.rs#L62" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

불리언 검사 맥락에서 시퀀스에 대한 `len` 호출을 검사합니다.

## 왜 나쁜가요?

빈 시퀀스는 불리언 맥락에서 거짓으로 간주됩니다. `len` 호출을 제거하거나 길이를 스칼라와 비교하면 됩니다.

## 예제

```python
fruits = ["orange", "apple"]
vegetables = []

if len(fruits):
    print(fruits)

if not len(vegetables):
    print(vegetables)
```

다음과 같이 고칩니다.

```python
fruits = ["orange", "apple"]
vegetables = []

if fruits:
    print(fruits)

if not vegetables:
    print(vegetables)
```

## 수정 안전성

`len` 호출에 주석이 포함되어 있으면 그 주석이 제거되므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들어 다음과 같은 경우 수정이 안전하지 않은 것으로 표시됩니다.

```python
fruits = []
if len(
    fruits  # comment
):
    ...
```

## 참고 자료

[PEP 8: 프로그래밍 권장 사항](https://peps.python.org/pep-0008/#programming-recommendations)
