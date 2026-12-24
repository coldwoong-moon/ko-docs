<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-assign-before-yield/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-assign-before-yield (RUF070)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.3">0.15.3</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-assign-before-yield%27%20OR%20RUF070)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funnecessary_assign_before_yield.rs#L41" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

변수에 대입한 직후 그 변수를 `yield`(또는 `yield from`)하고, 해당 변수를 다른 곳에서 참조하지 않는 변수 대입을 검사합니다.

## 왜 나쁜가요?

값을 직접 yield할 수 있으므로 변수 대입이 필요하지 않습니다.

## 예제

```python
def gen():
    x = 1
    yield x
```

다음과 같이 고칩니다.

```python
def gen():
    yield 1
```

## 수정 안전성

중간 변수 대입을 제거하면 제너레이터가 `yield`에서 일시 중단되었을 때 `locals()`와 디버거에 보이는 지역 변수 바인딩이 바뀌므로 이 수정은 항상 안전하지 않은 것으로 표시됩니다.
