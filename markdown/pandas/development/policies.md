<!-- 원문: https://pandas.pydata.org/docs/development/policies.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 정책

## 버전 정책

pandas는 느슨한 형태의 유의적 버전 관리([SemVer](https://semver.org))를 사용해 사용 중단, API 호환성, 버전 번호를 관리합니다.

pandas 릴리스 번호는 `MAJOR.MINOR.PATCH`로 이루어집니다.

API를 깨뜨리는 변경은 **메이저** 릴리스에서만 일어나야 합니다. 이런 변경은 무엇이 왜 바뀌는지, 기존 코드를 새 동작으로 옮기는 방법은 무엇인지에 관한 명확한 지침과 함께 문서화됩니다.

가능하면 곧바로 호환성을 깨뜨리는 변경 대신 사용 중단 경로를 제공합니다.

pandas는 **마이너** 릴리스에서 사용 중단을 도입합니다. 사용 중단은 기존 동작을 유지하면서 다음 사항에 관한 지침을 담은 경고를 내보냅니다.

- 대안이 있으면 비슷한 동작을 얻는 방법.
- 사용 중단이 시행될 pandas 버전.

패치 릴리스에서는 새 사용 중단을 도입하지 않습니다.

사용 중단은 **메이저** 릴리스에서만 시행됩니다. 예를 들어 어떤 동작이 pandas 3.1.0에서 사용 중단되면 3.x 계열의 모든 릴리스에서 경고와 함께 계속 작동합니다. 다음 메이저 릴리스(4.0.0)에서 동작이 바뀌고 사용 중단이 제거됩니다.

### 사용 중단 경고

pandas는 [PDEP-17](https://pandas.pydata.org/pdeps/0017-backwards-compatibility-and-deprecation-policy.html)에 따라 3단계 사용 중단 정책을 사용합니다.

1. 마이너 릴리스에서 사용 중단이 처음 도입되면 [`PandasDeprecationWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PandasDeprecationWarning.html#pandas.errors.PandasDeprecationWarning "(pandasref에서)")을 내보냅니다. 기본적으로 Python은 `__main__` 모듈 밖의 `DeprecationWarning`을 숨기므로, 최종 사용자는 명시적으로 켜지 않는 한 대개 이 경고를 보지 못합니다. 이로써 다운스트림 라이브러리는 사용자에게 알려지기 전에 이전할 시간을 얻습니다.
2. 다음 메이저 버전 전의 마지막 마이너 릴리스에서 이 경고는 Python이 기본적으로 표시하는 [`PandasFutureWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PandasFutureWarning.html#pandas.errors.PandasFutureWarning "(pandasref에서)")으로 승격됩니다. 최종 사용자는 이 경고를 보게 되며, 마이너 릴리스 하나의 기간 동안 코드를 갱신할 수 있습니다.
3. 사용 중단된 동작은 다음 메이저 릴리스에서 제거됩니다.

예정된 변경에 관한 모든 경고는 [`PandasChangeWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PandasChangeWarning.html#pandas.errors.PandasChangeWarning "(pandasref에서)")을 상속합니다. 사용자는 다음 서브클래스로 경고를 거르거나 드러낼 수 있습니다.

- [`Pandas4Warning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.Pandas4Warning.html#pandas.errors.Pandas4Warning "(pandasref에서)"): pandas 4.0에서 시행될 변경입니다.
- [`Pandas5Warning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.Pandas5Warning.html#pandas.errors.Pandas5Warning "(pandasref에서)"): pandas 5.0에서 시행될 변경입니다.
- [`PandasPendingDeprecationWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PandasPendingDeprecationWarning.html#pandas.errors.PandasPendingDeprecationWarning "(pandasref에서)"): 대상 버전과 관계없이 `PendingDeprecationWarning`을 내보냅니다.
- [`PandasDeprecationWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PandasDeprecationWarning.html#pandas.errors.PandasDeprecationWarning "(pandasref에서)"): 대상 버전과 관계없이 `DeprecationWarning`을 내보냅니다.
- [`PandasFutureWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.PandasFutureWarning.html#pandas.errors.PandasFutureWarning "(pandasref에서)"): 대상 버전과 관계없이 `FutureWarning`을 내보냅니다.

참고

pandas는 때때로 마이너 또는 패치 릴리스의 일부로 *동작을 바꾸는* 버그 수정을 합니다. 어떤 변경이 버그 수정인지 API를 깨뜨리는 변경인지는 판단의 문제입니다. 최선을 다하겠으며, 이슈 트래커나 메일링 리스트의 개발 논의에 참여해 주시기를 바랍니다.

이 정책은 문서에서 **실험적(experimental)**이라고 표시한 기능에는 적용되지 않습니다. pandas는 실험적 기능의 동작을 언제든지 바꿀 수 있습니다.

## Python 지원

pandas는 [Python 지원에 관한 SPEC 0 지침](https://scientific-python.org/specs/spec-0000)을 그대로 따릅니다.

## 보안 정책

pandas의 보안 취약점을 신고하려면 <https://github.com/pandas-dev/pandas/security/policy> 로 가서 그곳의 지침을 참고하세요.
