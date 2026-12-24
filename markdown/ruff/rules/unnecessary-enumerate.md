<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-enumerate/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-enumerate (FURB148)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.291">v0.0.291</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-enumerate%27%20OR%20FURB148)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Funnecessary_enumerate.rs#L61" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

시퀀스를 순회할 때 인덱스나 값을 버리는 `enumerate` 사용을 검사합니다.

## 왜 나쁜가요?

내장 `enumerate` 함수는 시퀀스의 인덱스와 값이 모두 필요할 때 유용합니다.

시퀀스의 인덱스만 필요하면 `range(len(...))`를, 값만 필요하면 시퀀스 자체를 순회해야 합니다. 이 방식이 더 효율적이며 코드의 의도를 더 명확하게 전달합니다.

## 알려진 문제

이 규칙은 타입 추론의 한계 때문에 거짓 음성이 발생하기 쉽습니다. 즉, `enumerate`에 전달된 시퀀스가 리스트, 집합, 딕셔너리, 튜플 리터럴로 인스턴스화되었거나 타입 어노테이션으로 그렇게 표시된 경우에만 내장 함수 `len`을 사용하는 수정을 제안합니다.

내장 함수 `len`은 모든 객체 타입에 정의되어 있지 않으므로(제너레이터 등), `enumerate` 대신 `len`을 사용하도록 리팩터링하는 것이 항상 안전하지는 않습니다.

## 예제

```python
for index, _ in enumerate(sequence):
    print(index)

for _, value in enumerate(sequence):
    print(value)
```

다음과 같이 고칩니다.

```python
for index in range(len(sequence)):
    print(index)

for value in sequence:
    print(value)
```

## 참고 자료

- [Python 문서: `enumerate`](https://docs.python.org/3/library/functions.html#enumerate)
- [Python 문서: `range`](https://docs.python.org/3/library/stdtypes.html#range)
- [Python 문서: `len`](https://docs.python.org/3/library/functions.html#len)
