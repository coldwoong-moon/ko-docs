<!-- 원문: https://docs.astral.sh/ruff/rules/sorted-min-max/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# sorted-min-max (FURB192)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.0">0.16.0</a>에서 추가 ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27sorted-min-max%27%20OR%20FURB192)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fsorted_min_max.rs#L56" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

시퀀스의 최솟값이나 최댓값을 가져오기 위해 `sorted()`를 사용하는지 검사합니다.

## 왜 나쁜가요?

`sorted()`로 시퀀스의 최솟값이나 최댓값을 계산하는 것은 `min()`이나 `max()`를 직접 사용하는 것보다 비효율적이고 읽기 어렵습니다.

## 예제

```python
nums = [3, 1, 4, 1, 5]
lowest = sorted(nums)[0]
highest = sorted(nums)[-1]
highest = sorted(nums, reverse=True)[0]
```

다음과 같이 고칩니다.

```python
nums = [3, 1, 4, 1, 5]
lowest = min(nums)
highest = max(nums)
```

## 수정 안전성

경우에 따라 `min`이나 `max`로 옮기면 동작이 바뀔 수 있으며, 특히 동점을 처리할 때 그렇습니다.

예를 들어 키가 같은 요소가 여러 개 있으면 `sorted(data, key=itemgetter(0), reverse=True)[0]`은 리스트에서 *마지막* "최소" 요소를 반환합니다. 그러나 같은 상황에서 `min(data, key=itemgetter(0))`은 리스트의 *첫 번째* "최소" 요소를 반환합니다.

수정은 빈 시퀀스에 대해 발생하는 예외도 바꿉니다. `sorted([])[0]`은 `IndexError`를 발생시키지만 `min([])`과 `max([])`는 `ValueError`를 발생시킵니다. 특정 예외 타입 하나를 잡는 코드는 수정을 적용한 뒤 업데이트해야 합니다.

따라서 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `min`](https://docs.python.org/3/library/functions.html#min)
- [Python 문서: `max`](https://docs.python.org/3/library/functions.html#max)
