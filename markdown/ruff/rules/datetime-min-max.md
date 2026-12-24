<!-- 원문: https://docs.astral.sh/ruff/rules/datetime-min-max/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# datetime-min-max (DTZ901)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27datetime-min-max%27%20OR%20DTZ901)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_datetimez%2Frules%2Fdatetime_min_max.rs#L45" target="_blank">소스 보기</a>
</small>

**[flake8-datetimez](../rules.md#flake8-datetimez-dtz)** 린터에서 가져온 규칙입니다.

## 하는 일

`datetime.datetime.min`과 `datetime.datetime.max`의 사용을 검사합니다.

## 왜 나쁜가요?

`datetime.min`과 `datetime.max`는 시간대를 인식하지 않는 datetime 객체입니다.

따라서 `datetime.min`과 `datetime.max`에 대한 연산은 다음과 같이 예기치 않게 동작할 수 있습니다.

```python
import datetime

# Timezone: UTC-14
datetime.datetime.min.timestamp()  # ValueError: year 0 is out of range
datetime.datetime.max.timestamp()  # ValueError: year 10000 is out of range
```

## 예제

```python
import datetime

datetime.datetime.max
```

다음과 같이 고칩니다.

```python
import datetime

datetime.datetime.max.replace(tzinfo=datetime.UTC)
```

## 참고 자료

- [Python 문서: 어웨어 객체와 나이브 객체](https://docs.python.org/3/library/datetime.html#aware-and-naive-objects)
