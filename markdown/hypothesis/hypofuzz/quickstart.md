<!-- 원문: https://hypothesis.readthedocs.io/en/latest/hypofuzz/quickstart.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 빠른 시작

이 빠른 시작에서는 HypoFuzz를 사용할 준비를 합니다.

## 전제 조건: Hypothesis 테스트 준비하기

HypoFuzz는 [hypothesis](https://pypi.org/project/hypothesis/) 테스트를 실행하므로 먼저 테스트가 있어야 합니다. 아직 Hypothesis 테스트가 없다면 [Hypothesis 빠른 시작 안내](../quickstart.md)를 보고 Hypothesis 테스트를 작성한 다음 돌아오세요!

## 설치

HypoFuzz는 Hypothesis의 일부입니다. 추가 의존성은 `fuzz` 추가 기능으로 설치됩니다.

```shell
pip install "hypothesis[fuzz]"
```

## HypoFuzz 실행하기

HypoFuzz의 주 진입점은 [Hypothesis CLI](../reference/integrations.md#hypothesis-cli-fuzz)의 하위 명령인 `hypothesis fuzz`입니다.

`hypothesis fuzz`를 실행하면 두 가지 일이 일어납니다.

- 로컬 대시보드 웹 서버를 시작합니다.
- 사용 가능한 모든 코어로 Hypothesis 테스트를 찾아 실행합니다.

`--dashboard-only`와 `--no-dashboard`를 사용하면 각각 한 동작만 실행할 수 있습니다. 사용할 코어 수는 `-n/--numprocesses`로 제어할 수 있습니다.

HypoFuzz는 [pytest](https://pypi.org/project/pytest/)로 Hypothesis 테스트를 수집합니다. 따라서 `hypothesis fuzz`는 pytest가 테스트를 찾을 수 있는 디렉터리에서 실행해야 합니다. HypoFuzz가 테스트를 수집하는 방식을 제어하려면 [테스트 수집](collection.md)을 참고하세요.

더 보기

전체 명령 레퍼런스는 [명령줄 인터페이스](../reference/integrations.md#hypothesis-cli-fuzz) 문서를, HypoFuzz 설정에 관한 조언은 [운영 안내](operating.md)를 참고하세요.
