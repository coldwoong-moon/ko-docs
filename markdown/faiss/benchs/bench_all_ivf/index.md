<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/bench_all_ivf/README.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# IVF 변형 벤치마크

IVF 인덱스 변형의 벤치마크로, 압축, 속도, 정확도를 비교합니다.
결과는 [이 위키 장](https://github.com/facebookresearch/faiss/wiki/Indexing-1G-vectors)에 있습니다.


코드는 다음과 같이 구성됩니다.

- `datasets.py`: 데이터 파일에 접근하고, 정답을 계산하고, 정확도를 보고하는 코드

- `bench_all_ivf.py`: 역파일의 타입 하나를 평가

- `run_on_cluster_generic.bash`: 테스트하는 모든 인덱스 타입에 대해 `bench_all_ivf.py`를 호출.
    실험의 수가 꽤 많으므로 클러스터에서 벤치마크를 실행할 수 있도록 스크립트를 구성했습니다.

- `parse_bench_all_ivf.py`: 모든 결과로 보기 좋은 트레이드오프 그래프를 만듦.

코드는 Faiss에 의존하며, 큰 어휘에 대한 k-means 클러스터링에 GPU를 1~8개 사용할 수 있습니다.

위키의 결과를 위해 2018년 10월에 실행했습니다.
