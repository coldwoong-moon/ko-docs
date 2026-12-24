<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/contrib/README.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# contrib 모듈

contrib 디렉터리에는 다양한 작업을 위한 Faiss의 도우미 모듈이 들어 있습니다.

## 코드 구조

contrib 디렉터리는 faiss.contrib 모듈로 컴파일됩니다.
일부 모듈은 추가 모듈(예: GPU Faiss, pytorch, hdf5)에 의존할 수 있지만, 의존성을 늘리지 않기 위해 이들이 반드시 함께 컴파일되지는 않는다는 점에 유의하세요. 이를 제공하는 것은 사용자의 책임입니다.

## contrib 모듈 목록

### rpc.py

함수 매개변수와 결과를 pickle로 직렬화하는 매우 단순한 원격 프로시저 호출(Remote Procedure Call) 라이브러리로, client_server.py와 함께 사용합니다

### client_server.py

서버는 Faiss 인덱스에 대한 요청을 처리합니다. 클라이언트는 원격 인덱스를 호출합니다.
주로 데이터세트를 여러 컴퓨터에 샤딩하기 위한 것입니다. [분산 인덱스](https://github.com/facebookresearch/faiss/wiki/Indexes-that-do-not-fit-in-RAM#distributed-index)를 참고하세요

### ondisk.py

인덱스를 온디스크 인덱스로 병합하는 주요 로직을 담고 있습니다.
[온디스크 저장소](https://github.com/facebookresearch/faiss/wiki/Indexes-that-do-not-fit-in-RAM#on-disk-storage)를 참고하세요

### exhaustive_search.py

RAM에 다 들어가지 않을 수도 있는 데이터세트의 정답(ground truth) 검색 결과를 계산합니다. 사용할 수 있으면 GPU를 사용합니다.
`tests/test_contrib.TestComputeGT`에서 테스트합니다

### torch_utils.py

pytorch와 Faiss의 상호 운용 함수입니다. 이를 임포트하면 pytorch Tensor(CPU 또는 GPU)를 Faiss 인덱스와 다른 함수의 인수로 사용할 수 있습니다. Torch GPU 텐서는 Faiss GPU 인덱스에만 사용할 수 있습니다. Faiss GPU를 지원하는 패키지와 함께 임포트하면 현재 pytorch 스트림과 필요한 스트림 동기화가 자동으로 수행됩니다.

이 파일을 임포트한 뒤에도 faiss Python 인터페이스에서 Numpy ndarray를 계속 사용할 수 있습니다. 모든 인수는 일관되게 numpy ndarray이거나 Torch 텐서여야 하며, 섞어 쓸 수 없습니다.

`tests/test_contrib_torch.py`(CPU)와 `gpu/test/test_contrib_torch_gpu.py`(GPU)에서 테스트합니다.

### inspect_tools.py

SWIG로 감싼 C++ 객체를 검사하는 함수입니다. 대개는 필드를 읽어
알맞은 Python 배열로 변환하는 것을 의미합니다.

### ivf_tools.py

IVF의 거친 양자화기(coarse quantizer)를 재정의하여 할당에 유연성을 더하는 몇 가지 함수입니다.

### datasets.py

(h5py가 필요할 수 있음)

몇 가지 표준 데이터세트의 데이터에 접근하는 방법을 정의합니다.

### factory_tools.py

팩토리 문자열과 관련된 함수입니다.

### evaluation.py

검색 결과를 위한, 단순하지 않은 몇 가지 평가 함수입니다

### clustering.py

다음을 담고 있습니다.

- 특수한 데이터 타입(예: 희소 행렬)에 사용할 수 있는 kmeans의 Python 구현.

- 2단계 클러스터링 루틴과, 이를 적용해 IndexIVF를 학습시킬 수 있는 함수

### e_means

FP32 중심점 상태와 지수 이동 평균을 사용하는 미니배치 k-means입니다.
공개 `Emeans` API에 관해서는 [E-means 문서](e_means/index.md)를 참고하세요.

### big_batch_search.py

IVF 인덱스를 중심점 하나씩 차례로 검색합니다. RAM에 들어가지 않는 큰
데이터베이스 *그리고* 많은 수의 쿼리에 유용합니다.
