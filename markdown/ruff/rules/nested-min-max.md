<!-- 원문: https://docs.astral.sh/ruff/rules/nested-min-max/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# nested-min-max (PLW3301)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.266">v0.0.266</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27nested-min-max%27%20OR%20PLW3301)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fnested_min_max.rs#L78" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

중첩된 `min`과 `max` 호출을 검사합니다.

## 왜 나쁜가요?

중첩된 `min`과 `max` 호출을 단일 호출로 평탄화하면 가독성을 높일 수 있습니다.

## 예제

```python
minimum = min(1, 2, min(3, 4, 5))
maximum = max(1, 2, max(3, 4, 5))
diff = maximum - minimum
```

다음과 같이 고칩니다.

```python
minimum = min(1, 2, 3, 4, 5)
maximum = max(1, 2, 3, 4, 5)
diff = maximum - minimum
```

## 알려진 문제

결과 코드는 더 느리고 메모리를 더 많이 사용할 수 있으며, 중첩된 이터러블에서는 특히 그렇습니다. 예를 들어 다음 코드는

```python
iterable = range(3)
min(1, min(iterable))
```

다음과 같이 수정됩니다.

```python
iterable = range(3)
min(1, *iterable)
```

적어도 현재 CPython 버전에서는 이 코드가 `min`을 호출하기 전에 이터러블 전체에 대한 컬렉션을 할당하므로, 적어도 큰 이터러블에서는 성능 저하를 일으킬 수 있습니다.

## 수정 안전성

이 수정은 항상 안전하지 않으며, `NaN`이 포함된 float 비교처럼 완전한 동치 관계가 없는 타입에서는 프로그램의 동작을 바꿀 수 있습니다.

```python
print(min(2.0, min(float("nan"), 1.0)))  # before fix: 2.0
print(min(2.0, float("nan"), 1.0))  # after fix: 1.0

print(max(1.0, max(float("nan"), 2.0)))  # before fix: 1.0
print(max(1.0, float("nan"), 2.0))  # after fix: 2.0
```

이 수정은 바깥쪽 호출 안의 주석도 모두 제거합니다.

## 참고 자료

- [Python 문서: `min`](https://docs.python.org/3/library/functions.html#min)
- [Python 문서: `max`](https://docs.python.org/3/library/functions.html#max)
