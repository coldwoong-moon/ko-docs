<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/demos/rocksdb_ivf/README.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# RocksDB에 Faiss 역파일 리스트 저장하기

접두사 스캔 연산을 지원하는 RocksDB나 비슷한 키-값 저장소에 임의의 IVF 인덱스의 역파일 리스트를 저장하는 데모입니다.

# 빌드 방법

단순하게 하기 위해 conda로 빌드 환경을 만듭니다. Linux x86에서만 테스트했습니다.

```
conda create -n rocksdb_ivf
conda activate rocksdb_ivf
conda install pytorch::faiss-cpu conda-forge::rocksdb cmake make gxx_linux-64 sysroot_linux-64
cd ~/faiss/demos/rocksdb_ivf
cmake -B build .
make -C build -j$(nproc)
```

# 예제 실행하기

```
cd ~/faiss/demos/rocksdb_ivf/build
./demo_rocksdb_ivf test_db
```
