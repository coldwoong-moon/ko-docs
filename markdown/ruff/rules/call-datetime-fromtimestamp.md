<!-- 원문: https://docs.astral.sh/ruff/rules/call-datetime-fromtimestamp/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# call-datetime-fromtimestamp (DTZ006)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.188">v0.0.188</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27call-datetime-fromtimestamp%27%20OR%20DTZ006)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_datetimez%2Frules%2Fcall_datetime_fromtimestamp.rs#L53" target="_blank">소스 보기</a>
</small>

**[flake8-datetimez](../rules.md#flake8-datetimez-dtz)** 린터에서 가져온 규칙입니다.

## 하는 일

시간대를 지정하지 않은 `datetime.datetime.fromtimestamp()`의 사용을 검사합니다.

## 왜 나쁜가요?

Python datetime 객체는 나이브(naive)하거나 시간대를 인식(aware)할 수 있습니다. 어웨어 객체는 특정 시점을 나타내지만, 나이브 객체에는 다른 datetime 객체에 대해 자신의 위치를 모호하지 않게 정할 수 있는 충분한 정보가 없습니다. 이는 오류로 이어질 수 있으므로 항상 시간대를 인식하는 객체를 사용하는 것이 좋습니다.

`datetime.datetime.fromtimestamp(ts)` 또는 `datetime.datetime.fromtimestamp(ts, tz=None)`은 나이브 datetime 객체를 반환합니다. 대신 `datetime.datetime.fromtimestamp(ts, tz=<timezone>)`을 사용하여 시간대를 인식하는 객체를 만드세요.

## 예제

```python
import datetime

datetime.datetime.fromtimestamp(946684800)
```

다음과 같이 고칩니다.

```python
import datetime

datetime.datetime.fromtimestamp(946684800, tz=datetime.timezone.utc)
```

또는 Python 3.11 이상에서는 다음과 같이 합니다.

```python
import datetime

datetime.datetime.fromtimestamp(946684800, tz=datetime.UTC)
```

## 참고 자료

- [Python 문서: 어웨어 객체와 나이브 객체](https://docs.python.org/3/library/datetime.html#aware-and-naive-objects)
