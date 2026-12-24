<!-- 원문: https://docs.astral.sh/ruff/rules/non-augmented-assignment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-augmented-assignment (PLR6104)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.3.7">v0.3.7</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-augmented-assignment%27%20OR%20PLR6104)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fnon_augmented_assignment.rs#L79" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

복합 할당문으로 바꿀 수 있는 할당을 검사합니다.

## 왜 나쁜가요?

할당문의 오른쪽 항이 피연산자 중 하나가 할당 대상과 같은 이항 연산으로 이루어져 있으면 복합 할당으로 다시 쓸 수 있습니다. 예를 들어 `x = x + 1`은 `x += 1`로 다시 쓸 수 있습니다.

이런 연산을 수행할 때는 복합 할당이 더 간결하고 관용적입니다.

## 알려진 문제

경우에 따라 이 규칙은 할당 대상이 이항 연산의 오른쪽에 있는 할당(예: `x = x + y`가 아닌 `x = y + x`)을 탐지하지 않습니다. 이런 연산은 문자열과 같은 특정 데이터 타입에서 교환 법칙이 성립하지 않기 때문입니다.

예를 들어 `x = "prefix-" + x`는 `x += "prefix-"`와 동등하지 않지만, `x = 1 + x`는 `x += 1`과 동등합니다.

왼쪽 항의 타입을 쉽게 추론할 수 없으면 이 규칙은 해당 할당을 무시합니다.

## 예제

```python
x = x + 1
```

다음과 같이 고칩니다.

```python
x += 1
```

## 수정 안전성

대상이 리스트나 딕셔너리와 같은 가변 데이터 타입이면 복합 할당의 의미가 다르므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들어 다음 코드를 살펴보세요.

```python
foo = [1]
bar = foo
foo = foo + [2]
assert (foo, bar) == ([1, 2], [1])
```

이 할당을 복합 할당으로 바꾸면 `foo`와 `bar`가 같은 객체를 가리키므로 갱신 연산이 둘 모두에 적용됩니다.

```python
foo = [1]
bar = foo
foo += [2]
assert (foo, bar) == ([1, 2], [1, 2])
```

복합 할당은 일반 형태가 성공하는 곳에서 실패할 수도 있습니다. NumPy는 결과를 대상의 버퍼에 쓰므로, `a = a * b`가 새로운 형상으로 브로드캐스트되거나 dtype을 승격시키는 경우 `a *= b`는 예외를 발생시킵니다. 곱의 형상이 대상의 형상과 같아야 하는 `a @= b`도 마찬가지입니다.

이 수정은 문 전체를 교체하므로 그 안의 주석은 모두 사라집니다.
