<!-- 원문: https://hypothesis.readthedocs.io/en/latest/hypofuzz/features.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 기능

HypoFuzz의 핵심 원칙은 도입하는 데 수고가 들지 않아야 한다는 것입니다. Hypothesis 테스트만 있으면 나머지는 모두 자동입니다. 그 “나머지”에 무엇이 포함되는지 궁금하다면 이 페이지를 읽어 보세요.

## 실행 모델

HypoFuzz는 하나 이상의 워커 프로세스(기본값은 사용 가능한 코어마다 하나)와, 실시간 대시보드를 웹사이트로 제공하는 추가 프로세스 하나로 실행됩니다.

각 워커 프로세스에서 HypoFuzz는 새로운 커버리지를 발견하는 테스트에 우선순위를 둡니다. 이로써 발견 속도를 최대화하고, 결과적으로 코드의 각 분기를 커버하는 데 걸리는 시간을 최소화합니다. 이 적응형 접근 방식은 다른 퍼징 작업 흐름에 비해 HypoFuzz가 가진 장점 가운데 하나이며, 한 번에 전체 테스트 스위트에 적용할 수 있는 이유이기도 합니다.

## HypoFuzz 대시보드

HypoFuzz 대시보드는 퍼징 캠페인 전체의 현재 상태를 보여 주며, 테스트마다 더 많은 정보를 보여 주는 하위 페이지가 있습니다.

## 퍼저 세부 사항

문헌에 나오는 다른 퍼저와 비교하면 HypoFuzz는 효과가 있어 보이는 모든 기법을 섞은 기묘한 혼합물입니다. “하나의 기발한 아이디어”(지나치게 단순화하면 AFL = “커버리지 기반 변이”, [[BohmePhamRoychoudhury19](literature.md#id78 "M. Böhme, V. Pham, and A. Roychoudhury. Coverage-based greybox fuzzing as markov chain. IEEE Transactions on Software Engineering, 45(5):489-506, 2019. URL: https://mboehme.github.io/paper/TSE18.pdf, doi:10.1109/TSE.2017.2785841.")] = “드문 분기 쪽으로 치우치기” 등)에 기반하는 대신, 하나의 단순한 목표가 있습니다. *속성 기반 테스트 스위트를 퍼징하는 데 수고가 들지 않아야 한다*는 것입니다.

HypoFuzz는 Hypothesis에 이미 있는 기능을 활용하도록 설계되었으므로, 퍼징을 염두에 두고 테스트를 작성할 *수도* 있지만 관용적인 `@given` 테스트도 이미 잘 동작합니다.

### 기본 설계

표준적인 피드백 주도 그레이박스 퍼저입니다. 흥미로운 부분은 다음과 같습니다.

1. HypoFuzz는 네이티브 실행 파일이 아니라 Python 코드를 테스트합니다
2. 속성 기반 테스트를 활용해 비정상 종료뿐 아니라 의미상의 버그도 감지합니다
3. Hypothesis를 사용해 고도로 구조화되고 대체로 유효한 데이터를 생성합니다
4. 대부분의 퍼저보다 더 다양한 피드백을 활용합니다
5. 대부분의 퍼징 캠페인보다 *훨씬 더 많은* 대상을 퍼징합니다

### 코퍼스 증류

Hypothesis의 세계 최고 수준 테스트 케이스 축소(“shrinking”) 로직을 활용해, 각 분기를 커버하는 최소 예제 또는 그 밖에 시드를 유지할 이유가 있는 예제로 시드 풀을 유지합니다.

그 밖의 이유에는 [`hypothesis.event()`](../reference/api.md#hypothesis.event "hypothesis.event")를 통한 사용자 정의 레이블, [`hypothesis.target()`](../reference/api.md#hypothesis.target "hypothesis.target")을 통한 실숫값 지표가 있으며, 앞으로 더 추가될 것입니다.

### 변이 로직

변이 로직은 현재 최소한으로 쓸 만한 수준입니다. Hypothesis의 입력 구조 덕분에 놀라울 정도로 잘 동작하지만, 로드맵에는 상당한 개선이 예정되어 있습니다.

### 앙상블 퍼징

HypoFuzz는 데이터베이스에서 새로운 예제를 주기적으로 로드하여 앙상블 퍼징 [[CJM+19](literature.md#id81 "Yuanliang Chen, Yu Jiang, Fuchen Ma, Jie Liang, Mingzhe Wang, Chijin Zhou, Xun Jiao, and Zhuo Su. Enfuzz: ensemble fuzzing with seed synchronization among diverse fuzzers. In USENIX Security Symposium. 2019. URL: https://www.usenix.org/system/files/sec19-chen-yuanliang.pdf.")]을 기본적으로 지원합니다. 이는 각 테스트 함수가 동시에 여러 퍼저 프로세스에서 실행될 수 있는 `--unsafe` 모드에서도, 그리고 [.hypothesis.fuzz_one_input](https://hypothesis.readthedocs.io/en/latest/details.html#use-with-external-fuzzers) 훅 등을 활용하는 다른 퍼저 도구와도 동작합니다.

앙상블 퍼징은 앙상블로 묶인 동작들의 혼합으로도 모델링할 수 있으므로, HypoFuzz는 구현할 수 있는 모든 유용한 동작의 *적응형* 혼합을 실행하려고 합니다. 이것이 동작하는 만큼 앙상블의 이점을 얻으면서 그에 필요한 자원을 최소한으로 소비합니다.

## 내부 살짝 들여다보기

HypoFuzz가 Hypothesis보다 “더 나은” 것은 아닙니다. 서로 다른 게임을 하고 있으며, 주된 차이는 훨씬 오래 실행된다는 점입니다. 이는 다음을 뜻합니다.

- 커버리지 계측의 성능 오버헤드가 제값을 합니다. 입력이 특이한 일을 하는 때를 알 수 있어, 이후 비슷한 것을 생성하는 데 더 많은 시간을 쓸 수 있기 때문입니다.
- 다음 테스트로 넘어가기 전에 테스트마다 예제 100개를 실행하는 대신, 테스트를 번갈아 실행하고 테스트마다 서로 다른 개수의 예제를 실행하며 새로운 동작을 가장 빨리 발견하는 테스트에 집중할 수 있습니다.

가장 복잡한 테스트에 초점을 맞춰 더 흥미로운 예제를 생성하는 데 시간을 쓰며, *사람의 입력 없이* 그렇게 합니다.
