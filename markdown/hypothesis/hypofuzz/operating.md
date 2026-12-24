<!-- 원문: https://hypothesis.readthedocs.io/en/latest/hypofuzz/operating.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# HypoFuzz 운영하기

HypoFuzz는 노트북에서 쉽게 시작할 수 있습니다(그리고 계속 쓸 수도 있습니다!). 팀 규모의 프로젝트라면 공유 서버로 확장할 수 있고, 나아가 여러 서버나, 생겼다 사라지는 스팟 인스턴스와 유휴 용량으로 수평 확장할 수도 있습니다.

이 페이지에는 각 환경에 맞는 설정 요령이 있으며, 대시보드만으로 부족할 때 디버깅을 위해 Hypothesis로 실패하는 예제를 재현하는 방법도 포함합니다.

## 노트북에서 실행하기

노트북에서 로컬로 HypoFuzz를 실행할 때는 간단히 `hypothesis fuzz`를 사용할 것을 권장합니다. 이 명령은 대시보드와 관련 퍼즈 워커를 모두 실행합니다.

원한다면 `hypothesis fuzz --dashboard-only`와 `hypothesis fuzz --no-dashboard`를 별도 명령으로 실행하여, 대시보드를 계속 볼 수 있게 두면서 퍼즈 워커를 멈출 수 있습니다. 퍼즈 워커가 실행 중인지와 관계없이 언제든 `hypothesis fuzz --dashboard-only`로 대시보드를 실행할 수 있습니다.

대시보드의 “Collection” 페이지에는 HypoFuzz가 수집한(또는 수집하지 않은) 테스트가 표시되므로 디버깅에 도움이 될 수 있습니다.

## 서버에서 실행하기

이 절은 하나의 중앙 서버에서 HypoFuzz를 실행하는 경우를 다룹니다.

`hypothesis fuzz --dashboard-only`로 대시보드를 상시 실행하고, 적절할 때마다 `hypothesis fuzz --no-dashboard`로 별도의 퍼즈 워커를 실행할 것을 권장합니다. (적절한 때란 “커밋할 때마다 한 시간”, “하루에 한 번 한 시간”, 또는 수동으로 시작할 때일 수 있습니다.) 물론 서버가 버그를 무기한 찾도록 설정하려면 `hypothesis fuzz`로 둘을 함께 실행해도 됩니다.

### 로컬에서 실패 재현하기

HypoFuzz가 서버에서 실행되므로, HypoFuzz가 찾은 실패를 로컬에서 재현하려면 개발자가 서버의 Hypothesis 데이터베이스에 연결해야 합니다.

구체적인 설정 방법은 네트워크 토폴로지에 따라 다릅니다. 예를 들어 서버와 공유 파일 시스템을 쓴다면, 데이터베이스를 서버의 `.hypothesis` 데이터베이스 위치를 가리키는 [`DirectoryBasedExampleDatabase`](../reference/api.md#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")로 설정하면 됩니다. 더 복잡한 경우에는 [`RedisExampleDatabase`](../reference/api.md#hypothesis.extra.redis.RedisExampleDatabase "hypothesis.extra.redis.RedisExampleDatabase") 같은 네트워크 데이터베이스를 사용하거나 데이터베이스 클래스를 직접 작성해야 할 수 있습니다.

참고

HypoFuzz 데이터베이스에 관한 자세한 내용과 데이터베이스 클래스를 직접 작성하는 방법은 [HypoFuzz 데이터베이스](database.md)를 참고하세요.

최악의 경우 (그리고 서버가 [`DirectoryBasedExampleDatabase`](../reference/api.md#hypothesis.database.DirectoryBasedExampleDatabase "hypothesis.database.DirectoryBasedExampleDatabase")를 사용한다면) 서버의 `.hypothesis` 디렉터리를 코드베이스의 로컬 사본으로 복사해 실패를 재현할 수 있습니다.

## 분산 시스템에서 실행하기

이 절은 분산 워커가 생겼다 사라질 수 있고 계산 부하의 정도도 달라지는 분산 시스템에서 HypoFuzz를 실행하는 경우를 다룹니다.

단일 서버의 경우와 마찬가지로, `hypothesis fuzz --dashboard-only`로 대시보드를 상시 실행하고 각 분산 워커에서 `hypothesis fuzz --no-dashboard`를 실행할 것을 권장합니다.

hypothesis fuzz로 퍼즈 프로세스를 시작하면 유용한 작업을 시작하기까지 어느 정도의 시작 비용이 듭니다. pytest 수집을 마쳐야 하고(일반적으로 몇 초), 그런 다음 상태를 다시 로드하기 위해 이전 실행에서 발견한 커버링 입력을 재생해야 합니다. 재생 비용을 더 긴 기간에 분산해 짧은 실행의 비용 대비 효과를 개선하는 일이 로드맵에 있습니다.

또한 HypoFuzz의 적응형 기법은 워커 프로세스가 오래 살아 있을수록 계산 자원을 더 효율적으로 배분합니다. 짧은 실행도 이미 유용한 작업을 하고 추정기의 상태를 저장해 그 비율을 개선하려 하지만, 60분째의 1분은 첫 1분보다 몇 배 더 가치 있을 가능성이 높습니다.

대화형으로 테스트하거나 눈에 띄게 저렴한 스팟 인스턴스를 사용하는 것이 아니라면, HypoFuzz를 적어도 “점심시간 동안”, 더 일반적으로는 “밤새” 실행하고 12시간이나 24시간마다 다시 시작해 코드 변경을 반영할 것을 권장합니다.

분산 시스템의 데이터베이스로는 [`RedisExampleDatabase`](../reference/api.md#hypothesis.extra.redis.RedisExampleDatabase "hypothesis.extra.redis.RedisExampleDatabase")로 Redis를 사용할 것을 권장합니다. 아니면 데이터베이스 클래스를 쉽게 직접 작성할 수도 있으며([HypoFuzz 데이터베이스](database.md) 참고), 데이터베이스 클래스 구현을 Hypothesis에 기여하는 것도 매우 환영합니다!
