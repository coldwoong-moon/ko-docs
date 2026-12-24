<!-- 원문: https://networkx.org/documentation/stable/backends.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 백엔드

다음 백엔드는 NetworkX의 현재 안정 릴리스에서 동작하는 것으로 알려져 있습니다.

백엔드가 동작하기 위해 여기에 나열되어 있을 필요는 없으며, NetworkX 개발자가 모르는 백엔드도 많이 있을 수 있습니다. 백엔드를 설치한 다음, [튜토리얼](tutorial.md#using-networkx-backends)에 설명된 대로 `backend=...` 키워드 인수, `NETWORKX_BACKEND_PRIORITY` 환경 변수, 또는 구성 설정 `nx.config.backend_priority="..."`를 사용해 백엔드를 활성화할 수 있습니다.

특정 백엔드가 제공하는 NetworkX 함수, 설치 방법, 지원하는 백엔드별 구성에 대한 설명은 해당 백엔드의 문서를 참고하세요.

| 이름 | 설명 |
| --- | --- |
| [nx-parallel](https://github.com/networkx/nx-parallel) | joblib을 사용해 여러 NetworkX 함수를 병렬화한 구현 |
| [nx-cugraph](https://rapids.ai/nx-cugraph) | RAPIDS cuGraph와 NVIDIA GPU를 사용한 GPU 가속 |
| [nx-arangodb](https://github.com/arangodb/nx-arangodb) | NetworkX 그래프에 ArangoDB를 영속성 계층으로 매끄럽게 추가 |
| [nx-neptune](https://github.com/awslabs/nx-neptune) | 계산 작업을 AWS Neptune Analytics 서비스로 매끄럽게 오프로드 |
