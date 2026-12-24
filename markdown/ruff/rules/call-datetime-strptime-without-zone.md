<!-- 원문: https://docs.astral.sh/ruff/rules/call-datetime-strptime-without-zone/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# call-datetime-strptime-without-zone (DTZ007)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.188">v0.0.188</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27call-datetime-strptime-without-zone%27%20OR%20DTZ007)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_datetimez%2Frules%2Fcall_datetime_strptime_without_zone.rs#L56" target="_blank">소스 보기</a>
</small>

**[flake8-datetimez](../rules.md#flake8-datetimez-dtz)** 린터에서 가져온 규칙입니다.

## 하는 일

나이브 datetime 객체를 만드는 `datetime.datetime.strptime()`의 사용을 검사합니다.

## 왜 나쁜가요?

Python datetime 객체는 나이브(naive)하거나 시간대를 인식(aware)할 수 있습니다. 어웨어 객체는 특정 시점을 나타내지만, 나이브 객체에는 다른 datetime 객체에 대해 자신의 위치를 모호하지 않게 정할 수 있는 충분한 정보가 없습니다. 이는 오류로 이어질 수 있으므로 항상 시간대를 인식하는 객체를 사용하는 것이 좋습니다.

`%z`가 없는 `datetime.datetime.strptime()`은 나이브 datetime 객체를 반환합니다. 뒤에 `.replace(tzinfo=<timezone>)`이나 `.astimezone()`을 붙이세요.

## 예제

```python
import datetime

datetime.datetime.strptime("2022/01/31", "%Y/%m/%d")
```

대신 `.replace(tzinfo=<timezone>)`을 사용하세요.

```python
import datetime

datetime.datetime.strptime("2022/01/31", "%Y/%m/%d").replace(
    tzinfo=datetime.timezone.utc
)
```

또는 `.astimezone()`을 사용하세요.

```python
import datetime

datetime.datetime.strptime("2022/01/31", "%Y/%m/%d").astimezone(datetime.timezone.utc)
```

Python 3.11 이상에서는 `datetime.timezone.utc`를 `datetime.UTC`로 바꿀 수 있습니다.

## 참고 자료

- [Python 문서: 어웨어 객체와 나이브 객체](https://docs.python.org/3/library/datetime.html#aware-and-naive-objects)
- [Python 문서: `strftime()`과 `strptime()`의 동작](https://docs.python.org/3/library/datetime.html#strftime-and-strptime-behavior)
