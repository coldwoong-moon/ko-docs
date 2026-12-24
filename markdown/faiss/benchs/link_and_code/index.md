<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/link_and_code/README.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# link & code 구현의 README

## 이것은 무엇인가요?

Link & code는 HNSW 인덱싱을 압축과 결합하고, 유사도 그래프의 이웃 구조를
활용해 복원을 개선하는 인덱싱 방법입니다. 설명은 다음
논문에 있습니다.

```
@inproceedings{link_and_code,
   author = {Matthijs Douze and Alexandre Sablayrolles and Herv\'e J\'egou},
   title = {Link and code: Fast indexing with graphs and compact regression codes},
   booktitle = {CVPR},
   year = {2018}
}
```

ArXiV는 [여기](https://arxiv.org/abs/1804.09996)

이 논문에 필요한 코드는 버전 1.8.0에서 Faiss에서 제거되었습니다.
동작하는 버전이 필요하면 Faiss 1.7.4를 사용하세요.
