<!-- 원문: https://docs.astral.sh/ruff/rules/mutable-fromkeys-value/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# mutable-fromkeys-value (RUF024)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27mutable-fromkeys-value%27%20OR%20RUF024)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fmutable_fromkeys_value.rs#L52" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

`dict.fromkeys`의 값 인수로 전달된 가변 객체를 검사합니다.

## 왜 나쁜가요?

`dict.fromkeys` 메서드로 만든 딕셔너리의 모든 값은 제공된 객체의 같은 인스턴스를 가리킵니다. 그 객체를 수정하면 모든 값이 수정되므로 예상치 못한 동작으로 이어질 수 있습니다. 예를 들어 빈 리스트(`[]`)를 기본값으로 제공하면 딕셔너리의 모든 값이 같은 리스트를 사용하므로, 어느 한 항목에 추가하면 모든 항목에 추가됩니다.

대신 컴프리헨션을 사용하여 기본값의 인스턴스가 서로 구별되는 딕셔너리를 생성하세요.

## 예제

```python
cities = dict.fromkeys(["UK", "Poland"], [])
cities["UK"].append("London")
cities["Poland"].append("Poznan")
print(cities)  # {'UK': ['London', 'Poznan'], 'Poland': ['London', 'Poznan']}
```

다음과 같이 고칩니다.

```python
cities = {country: [] for country in ["UK", "Poland"]}
cities["UK"].append("London")
cities["Poland"].append("Poznan")
print(cities)  # {'UK': ['London'], 'Poland': ['Poznan']}
```

## 수정 안전성

이 수정은 공유된 가변 인스턴스 대신 딕셔너리의 값마다 별개의 객체를 사용하게 하여 프로그램의 동작을 바꾸므로 안전하지 않은 것으로 표시됩니다. 경우에 따라 프로그램이 이전 동작에 의존할 수도 있습니다.

## 참고 자료

- [Python 문서: `dict.fromkeys`](https://docs.python.org/3/library/stdtypes.html#dict.fromkeys)
