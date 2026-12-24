<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/README.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# Faiss

Faiss는 밀집 벡터의 효율적인 유사도 검색과 클러스터링을 위한 라이브러리입니다. RAM에 다 들어가지 않을 수도 있는 것까지, 어떤 크기의 벡터 집합에서든 검색하는 알고리즘을 담고 있습니다. 평가와 매개변수 조정을 위한 보조 코드도 들어 있습니다. 클러스터링을 위해 Faiss에는 [**e-means**](contrib/e_means/index.md)와 **balanced e-means**가 포함되어 있습니다. e-means는 k-means를 대체하는 것으로, CPU와 GPU에서 약 10분의 1의 에포크로 더 낮은 손실에 도달합니다. balanced e-means는 매우 빠른 학습으로 거의 완벽한 균형에 도달합니다. Faiss는 C++로 작성되었으며 Python/numpy용 완전한 래퍼를 제공합니다. 가장 유용한 알고리즘 중 일부는 GPU로도 구현되어 있습니다. 주로 Meta의 [Fundamental AI Research](https://ai.facebook.com/) 그룹에서 개발합니다.

## 소식

최신 기능에 관한 자세한 정보는 [CHANGELOG.md](https://github.com/facebookresearch/faiss/blob/v1.16.1/CHANGELOG.md)를 참고하세요.

## 소개

Faiss에는 유사도 검색을 위한 여러 방법이 들어 있습니다. 인스턴스가 벡터로 표현되고 정수로 식별되며, 벡터를 L2(유클리드) 거리나 내적으로 비교할 수 있다고 가정합니다. 쿼리 벡터와 비슷한 벡터란 쿼리 벡터와의 L2 거리가 가장 작거나 내적이 가장 큰 벡터입니다. 정규화된 벡터의 내적이 코사인 유사도이므로 코사인 유사도도 지원합니다.

이진 벡터나 간결한 양자화 코드에 기반한 방법 등 일부 방법은 벡터의 압축된 표현만 사용하며 원래 벡터를 보관할 필요가 없습니다. 일반적으로 그 대가로 검색의 정밀도가 낮아지지만, 이런 방법은 단일 서버의 메인 메모리에서 수십억 개의 벡터까지 확장할 수 있습니다. HNSW와 NSG 같은 다른 방법은 원시 벡터 위에 인덱싱 구조를 더해 검색을 더 효율적으로 만듭니다.

GPU 구현은 CPU 메모리나 GPU 메모리의 입력을 모두 받을 수 있습니다. GPU가 있는 서버에서는 GPU 인덱스를 CPU 인덱스의 대체품으로 그대로 사용할 수 있으며(예를 들어 `IndexFlatL2`를 `GpuIndexFlatL2`로 바꿉니다), GPU 메모리와의 복사는 자동으로 처리됩니다. 다만 입력과 출력이 모두 GPU에 머물러 있으면 결과를 더 빨리 얻습니다. 단일 GPU와 다중 GPU 사용을 모두 지원합니다.

## 설치

Faiss는 Python의 Anaconda용으로 미리 컴파일된 라이브러리를 제공합니다. [faiss-cpu](https://anaconda.org/pytorch/faiss-cpu), [faiss-gpu](https://anaconda.org/pytorch/faiss-gpu), [faiss-gpu-cuvs](https://anaconda.org/pytorch/faiss-gpu-cuvs)를 참고하세요. 라이브러리는 대부분 C++로 구현되어 있으며, 유일한 의존성은 [BLAS](https://en.wikipedia.org/wiki/Basic_Linear_Algebra_Subprograms) 구현입니다. 선택적 GPU 지원은 CUDA나 AMD ROCm을 통해 제공되며, Python 인터페이스도 선택 사항입니다. NVIDIA [cuVS](https://github.com/rapidsai/cuvs)의 백엔드 GPU 구현도 선택적으로 활성화할 수 있습니다. cmake로 컴파일합니다. 자세한 내용은 [INSTALL.md](INSTALL.md)를 참고하세요.

## Faiss의 동작 방식

Faiss는 벡터 집합을 저장하고, 그 안에서 L2 및/또는 내적 벡터 비교로 검색하는 함수를 제공하는 인덱스 타입을 중심으로 만들어졌습니다. 정확 검색처럼 단순한 기준선인 인덱스 타입도 있습니다. 사용할 수 있는 인덱싱 구조는 대부분 다음 항목 간의 다양한 절충에 해당합니다.

- 검색 시간
- 검색 품질
- 인덱스 벡터당 메모리 사용량
- 학습 시간
- 추가 시간
- 비지도 학습에 필요한 외부 데이터의 필요성

선택적 GPU 구현은 고차원 벡터를 위한 정확 및 근사(압축 영역) 최근접 이웃 검색 구현, Lloyd의 k-means, 작은 k 선택 알고리즘에서 (2017년 3월 기준으로) 알려진 것 가운데 아마도 가장 빠른 것을 제공합니다. [구현은 여기에 자세히 설명되어 있습니다](https://arxiv.org/abs/1702.08734).

## Faiss의 전체 문서

다음은 문서의 진입점입니다.

- 전체 문서는 [위키 페이지](https://github.com/facebookresearch/faiss/wiki)에서 찾을 수 있으며, 여기에는 [튜토리얼](https://github.com/facebookresearch/faiss/wiki/Getting-started), [FAQ](https://github.com/facebookresearch/faiss/wiki/FAQ), [문제 해결 절](https://github.com/facebookresearch/faiss/wiki/Troubleshooting)이 포함됩니다
- [doxygen 문서](https://faiss.ai/)는 코드 주석에서 추출한 클래스별 정보를 제공합니다
- 연구 논문 [Polysemous codes](https://arxiv.org/abs/1609.01882)와 [Billion-scale similarity search with GPUs](https://arxiv.org/abs/1702.08734)의 결과를 재현하려면 [벤치마크 README](benchs/index.md)를 참고하세요. [
Link and code: Fast indexing with graphs and compact regression codes](https://arxiv.org/abs/1804.09996)에 관해서는 [link_and_code README](benchs/link_and_code/index.md)를 참고하세요

## 저자

Faiss의 주요 저자는 다음과 같습니다.

- [Hervé Jégou](https://github.com/jegou)가 Faiss 프로젝트를 시작하고 첫 구현을 작성했습니다
- [Matthijs Douze](https://github.com/mdouze)가 CPU Faiss의 대부분을 구현했습니다
- [Jeff Johnson](https://github.com/wickedfoo)이 GPU Faiss 전체를 구현했습니다
- [Lucas Hosseini](https://github.com/beauby)가 이진 인덱스와 빌드 시스템을 구현했습니다
- [Chengqi Deng](https://github.com/KinglittleQ)이 NSG, NNdescent, 그리고 가법 양자화 코드의 상당 부분을 구현했습니다.
- [Alexandr Guzhva](https://github.com/alexanderguzhva)가 SIMD, 메모리 할당과 배치, 벡터 코덱의 빠른 디코딩 커널 등 많은 최적화를 했습니다.
- [Gergely Szilvasy](https://github.com/algoriddle)가 빌드 시스템과 벤치마킹 프레임워크를 맡았습니다.

## 참고 문헌

연구 논문에서 Faiss를 사용할 때 인용할 참고 문헌은 다음과 같습니다.

```
@article{douze2024faiss,
      title={The Faiss library},
      author={Matthijs Douze and Alexandr Guzhva and Chengqi Deng and Jeff Johnson and Gergely Szilvasy and Pierre-Emmanuel Mazaré and Maria Lomeli and Lucas Hosseini and Hervé Jégou},
      year={2024},
      eprint={2401.08281},
      archivePrefix={arXiv},
      primaryClass={cs.LG}
}
```
GPU 버전의 Faiss에는 다음을 인용하세요.

```
@article{johnson2019billion,
  title={Billion-scale similarity search with {GPUs}},
  author={Johnson, Jeff and Douze, Matthijs and J{\'e}gou, Herv{\'e}},
  journal={IEEE Transactions on Big Data},
  volume={7},
  number={3},
  pages={535--547},
  year={2019},
  publisher={IEEE}
}
```

## Faiss 커뮤니티 참여

Faiss에 관한 공개 토론이나 질문은 https://github.com/facebookresearch/faiss/discussions 를 방문하세요.

저장소의 [이슈 페이지](https://github.com/facebookresearch/faiss/issues)를 살펴보고 있습니다.
버그 보고, 질문 등을 할 수 있습니다.

## 법적 고지

Faiss는 MIT 라이선스로 배포됩니다. 최상위 디렉터리의 [LICENSE 파일](https://github.com/facebookresearch/faiss/blob/main/LICENSE)을 참고하세요.

Copyright © Meta Platforms, Inc.
