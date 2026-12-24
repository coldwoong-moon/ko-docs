<!-- 원문: https://scikit-learn.org/stable/modules/decomposition.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 2.5. 신호를 성분으로 분해하기(행렬 분해 문제)

## 2.5.1. 주성분 분석(PCA)

### 2.5.1.1. 정확한 PCA와 확률적 해석

PCA는 다변량 데이터셋을 최대량의 분산을 설명하는 일련의 연속된 직교 성분으로 분해하는 데 사용됩니다. scikit-learn에서 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")는 `fit` 메서드에서 성분 \(n\)개를 학습하는 *변환기* 객체로 구현되어 있으며, 새로운 데이터를 이 성분들에 투영하는 데 사용할 수 있습니다.

PCA는 SVD를 적용하기 전에 각 특성의 입력 데이터를 중심화하지만 스케일링하지는 않습니다. 선택적 매개변수 `whiten=True`를 사용하면 각 성분을 단위 분산으로 스케일링하면서 데이터를 특이 공간에 투영할 수 있습니다. 이는 뒤따르는 모델이 신호의 등방성에 강한 가정을 하는 경우에 유용할 때가 많습니다. 예를 들어 RBF 커널을 사용하는 서포트 벡터 머신과 K-평균 군집화 알고리즘이 그렇습니다.

다음은 4개의 특성으로 이루어진 iris 데이터셋을 분산을 가장 많이 설명하는 2개 차원에 투영한 예입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_pca_vs_lda_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_pca_vs_lda_001.png.webp)](https://scikit-learn.org/stable/auto_examples/decomposition/plot_pca_vs_lda.html)

[`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)") 객체는 PCA가 설명하는 분산의 양에 기반해 데이터의 가능도를 제공할 수 있는 PCA의 확률적 해석도 제공합니다. 따라서 교차 검증에 사용할 수 있는 [score](../glossary.md#term-score) 메서드를 구현합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_pca_vs_fa_model_selection_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_pca_vs_fa_model_selection_001.png.webp)](https://scikit-learn.org/stable/auto_examples/decomposition/plot_pca_vs_fa_model_selection.html)

예제

- [Principal Component Analysis (PCA) on Iris Dataset](https://scikit-learn.org/stable/auto_examples/decomposition/plot_pca_iris.html#sphx-glr-auto-examples-decomposition-plot-pca-iris-py "(sklref에서)")
- [Comparison of LDA and PCA 2D projection of Iris dataset](https://scikit-learn.org/stable/auto_examples/decomposition/plot_pca_vs_lda.html#sphx-glr-auto-examples-decomposition-plot-pca-vs-lda-py "(sklref에서)")
- [Model selection with Probabilistic PCA and Factor Analysis (FA)](https://scikit-learn.org/stable/auto_examples/decomposition/plot_pca_vs_fa_model_selection.html#sphx-glr-auto-examples-decomposition-plot-pca-vs-fa-model-selection-py "(sklref에서)")

### 2.5.1.2. 점진적 PCA

[`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)") 객체는 매우 유용하지만 큰 데이터셋에서는 몇 가지 한계가 있습니다. 가장 큰 한계는 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")가 배치 처리만 지원한다는 것인데, 이는 처리할 모든 데이터가 주 메모리에 들어가야 한다는 뜻입니다. [`IncrementalPCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.IncrementalPCA.html#sklearn.decomposition.IncrementalPCA "(sklref에서)") 객체는 다른 형태의 처리를 사용하며, 데이터를 미니배치 방식으로 처리하면서 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")의 결과와 거의 정확히 일치하는 부분 계산을 할 수 있게 해 줍니다. [`IncrementalPCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.IncrementalPCA.html#sklearn.decomposition.IncrementalPCA "(sklref에서)")를 사용하면 다음 중 한 가지 방법으로 코어 외부 주성분 분석을 구현할 수 있습니다.

- 로컬 하드 드라이브나 네트워크 데이터베이스에서 순차적으로 가져온 데이터 청크에 `partial_fit` 메서드를 사용합니다.
- `numpy.memmap`을 사용해 메모리 매핑된 파일에 fit 메서드를 호출합니다.

[`IncrementalPCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.IncrementalPCA.html#sklearn.decomposition.IncrementalPCA "(sklref에서)")는 `explained_variance_ratio_`를 점진적으로 갱신하기 위해 성분과 잡음 분산의 추정값만 저장합니다. 그래서 메모리 사용량은 데이터셋에서 처리할 샘플의 수가 아니라 배치별 샘플 수에 따라 달라집니다.

[`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")에서와 마찬가지로 [`IncrementalPCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.IncrementalPCA.html#sklearn.decomposition.IncrementalPCA "(sklref에서)")는 SVD를 적용하기 전에 각 특성의 입력 데이터를 중심화하지만 스케일링하지는 않습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_incremental_pca_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_incremental_pca_001.png.webp)](https://scikit-learn.org/stable/auto_examples/decomposition/plot_incremental_pca.html)

[![../../../../scikit-learn/_images/sphx_glr_plot_incremental_pca_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_incremental_pca_002.png.webp)](https://scikit-learn.org/stable/auto_examples/decomposition/plot_incremental_pca.html)

예제

- [Incremental PCA](https://scikit-learn.org/stable/auto_examples/decomposition/plot_incremental_pca.html#sphx-glr-auto-examples-decomposition-plot-incremental-pca-py "(sklref에서)")

### 2.5.1.3. 무작위 SVD를 사용한 PCA

낮은 특잇값과 관련된 성분의 특이 벡터를 버려, 대부분의 분산을 보존하는 더 낮은 차원의 공간에 데이터를 투영하는 것이 유용한 경우가 많습니다.

예를 들어 얼굴 인식을 위해 64x64 픽셀 회색조 사진을 다룬다면 데이터의 차원은 4096이며, 이렇게 폭이 넓은 데이터로 RBF 서포트 벡터 머신을 훈련하면 느립니다. 게다가 사람 얼굴 사진은 모두 어느 정도 비슷해 보이므로 데이터의 내재 차원이 4096보다 훨씬 낮다는 것을 알고 있습니다. 샘플은 훨씬 더 낮은 차원(예를 들어 약 200)의 매니폴드에 놓입니다. PCA 알고리즘은 차원을 줄이는 동시에 설명된 분산의 대부분을 보존하면서 데이터를 선형으로 변환하는 데 사용할 수 있습니다.

이런 경우 선택적 매개변수 `svd_solver='randomized'`와 함께 사용하는 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)") 클래스가 매우 유용합니다. 대부분의 특이 벡터를 버릴 것이므로, 실제로 변환을 수행하기 위해 유지할 특이 벡터의 근사 추정값으로 계산을 제한하는 것이 훨씬 효율적입니다.

예를 들어 다음은 Olivetti 데이터셋의 샘플 초상 16개(0.0을 중심으로 함)를 보여 줍니다. 오른쪽은 초상 형태로 형상을 바꾼 처음 16개의 특이 벡터입니다. 크기가 \(n_{samples} = 400\)이고 \(n_{features} = 64 \times 64 = 4096\)인 데이터셋에서 상위 16개의 특이 벡터만 필요하므로 계산 시간은 1초 미만입니다.

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_001.png) [그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_002.png)**

\(n_{\max} = \max(n_{\mathrm{samples}}, n_{\mathrm{features}})\)이고 \(n_{\min} = \min(n_{\mathrm{samples}}, n_{\mathrm{features}})\)라고 표기하면, 무작위 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")의 시간 복잡도는 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")에 구현된 정확한 방법의 \(O(n_{\max}^2 \cdot n_{\min})\) 대신 \(O(n_{\max}^2 \cdot n_{\mathrm{components}})\)입니다.

무작위 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")의 메모리 사용량도 정확한 방법의 \(n_{\max} \cdot n_{\min}\) 대신 \(2 \cdot n_{\max} \cdot n_{\mathrm{components}}\)에 비례합니다.

참고: `svd_solver='randomized'`인 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")의 `inverse_transform` 구현은 `whiten=False`(기본값)이더라도 `transform`의 정확한 역변환이 아닙니다.

예제

- [Faces recognition example using eigenfaces and kernel approximation](https://scikit-learn.org/stable/auto_examples/applications/plot_face_recognition.html#sphx-glr-auto-examples-applications-plot-face-recognition-py "(sklref에서)")
- [Faces dataset decompositions](https://scikit-learn.org/stable/auto_examples/decomposition/plot_faces_decomposition.html#sphx-glr-auto-examples-decomposition-plot-faces-decomposition-py "(sklref에서)")

참고 문헌

- [“Finding structure with randomness: Stochastic algorithms for constructing approximate matrix decompositions”](https://arxiv.org/abs/0909.4061)의 알고리즘 4.3, Halko, et al., 2009
- [“An implementation of a randomized algorithm for principal component
  analysis”](https://arxiv.org/abs/1412.3510) A. Szlam et al. 2014

### 2.5.1.4. 희소 주성분 분석(SparsePCA와 MiniBatchSparsePCA)

[`SparsePCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.SparsePCA.html#sklearn.decomposition.SparsePCA "(sklref에서)")는 데이터를 가장 잘 재구성하는 희소 성분의 집합을 추출하는 것을 목표로 하는 PCA의 변형입니다.

미니배치 희소 PCA([`MiniBatchSparsePCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.MiniBatchSparsePCA.html#sklearn.decomposition.MiniBatchSparsePCA "(sklref에서)"))는 더 빠르지만 덜 정확한 [`SparsePCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.SparsePCA.html#sklearn.decomposition.SparsePCA "(sklref에서)")의 변형입니다. 주어진 반복 횟수 동안 특성 집합의 작은 청크를 반복해 속도를 높입니다.

주성분 분석([`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)"))에는 이 방법으로 추출한 성분이 오로지 밀집된 표현을 갖는다는 단점이 있습니다. 즉 원래 변수의 선형 결합으로 표현했을 때 계수가 0이 아닙니다. 이 때문에 해석이 어려울 수 있습니다. 많은 경우 실제 기저 성분은 희소 벡터로 생각하는 것이 더 자연스럽습니다. 예를 들어 얼굴 인식에서는 성분이 얼굴의 부분에 자연스럽게 대응할 수 있습니다.

희소 주성분은 원래 특성 중 어떤 것이 샘플 사이의 차이에 기여하는지 뚜렷하게 강조하는, 더 간결하고 해석하기 쉬운 표현을 만듭니다.

다음 예는 Olivetti faces 데이터셋에서 희소 PCA를 사용해 추출한 성분 16개를 보여 줍니다. 규제 항이 많은 0을 만들어 내는 것을 볼 수 있습니다. 또한 데이터의 자연스러운 구조 때문에 0이 아닌 계수가 세로로 인접합니다. 모델이 이를 수학적으로 강제하는 것은 아닙니다. 각 성분은 벡터 \(h \in \mathbf{R}^{4096}\)이며, 사람이 보기 쉽게 64x64 픽셀 이미지로 시각화할 때를 제외하면 세로 인접이라는 개념은 없습니다. 아래에 표시된 성분이 국소적으로 보이는 것은 데이터에 내재된 구조의 효과로, 이 구조 때문에 그런 국소 패턴이 재구성 오차를 최소화합니다. 인접성과 여러 종류의 구조를 고려하는 희소성 유도 노름도 있습니다. 이런 방법의 검토는 [[Jen09]](#jen09)를 참고하세요. 희소 PCA를 사용하는 방법에 관한 자세한 내용은 아래의 예제 절을 참고하세요.

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_002.png) [그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_005.png)**

희소 PCA 문제에는 여러 가지 정식화가 있습니다. 여기에 구현된 것은 [[Mrl09]](#mrl09)에 기반합니다. 푸는 최적화 문제는 성분에 \(\ell_1\) 페널티를 둔 PCA 문제(사전 학습)입니다.

\[\begin{split}(U^*, V^*) = \underset{U, V}{\operatorname{arg\,min\,}} & \frac{1}{2}
||X-UV||_{\text{Fro}}^2+\alpha||V||_{1,1} \\
\text{subject to } & ||U_k||_2 \leq 1 \text{ for all }
0 \leq k < n_{components}\end{split}\]

\(||.||_{\text{Fro}}\)는 프로베니우스 노름을, \(||.||_{1,1}\)은 행렬의 모든 항목의 절댓값 합인 항목별 행렬 노름을 나타냅니다. 희소성을 유도하는 \(||.||_{1,1}\) 행렬 노름은 훈련 샘플이 적을 때 잡음에서 성분을 학습하는 것도 막습니다. 페널티의 정도(따라서 희소성)는 하이퍼파라미터 `alpha`로 조정할 수 있습니다. 값이 작으면 약하게 규제된 분해가 되고, 값이 크면 많은 계수가 0으로 축소됩니다.

참고

[`MiniBatchSparsePCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.MiniBatchSparsePCA.html#sklearn.decomposition.MiniBatchSparsePCA "(sklref에서)") 클래스는 온라인 알고리즘의 취지를 따르지만 `partial_fit`을 구현하지 않습니다. 이 알고리즘은 샘플 방향이 아니라 특성 방향으로 온라인이기 때문입니다.

예제

- [Faces dataset decompositions](https://scikit-learn.org/stable/auto_examples/decomposition/plot_faces_decomposition.html#sphx-glr-auto-examples-decomposition-plot-faces-decomposition-py "(sklref에서)")

참고 문헌

[[Mrl09](#id2)]

[“Online Dictionary Learning for Sparse Coding”](https://www.di.ens.fr/~fbach/mairal_icml09.pdf)
J. Mairal, F. Bach, J. Ponce, G. Sapiro, 2009

[[Jen09](#id1)]

[“Structured Sparse Principal Component Analysis”](https://www.di.ens.fr/~fbach/sspca_AISTATS2010.pdf)
R. Jenatton, G. Obozinski, F. Bach, 2009

## 2.5.2. 커널 주성분 분석(kPCA)

### 2.5.2.1. 정확한 커널 PCA

[`KernelPCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.KernelPCA.html#sklearn.decomposition.KernelPCA "(sklref에서)")는 커널([쌍별 거리 척도, 유사도, 커널](metrics.md#metrics) 참고)을 사용해 비선형 차원 축소를 달성하는 PCA의 확장입니다 [[Scholkopf1997]](#scholkopf1997). 잡음 제거, 압축, 구조화된 예측(커널 의존성 추정) 등 많은 응용이 있습니다. [`KernelPCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.KernelPCA.html#sklearn.decomposition.KernelPCA "(sklref에서)")는 `transform`과 `inverse_transform`을 모두 지원합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_kernel_pca_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_kernel_pca_002.png.webp)](https://scikit-learn.org/stable/auto_examples/decomposition/plot_kernel_pca.html)

참고

[`KernelPCA.inverse_transform`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.KernelPCA.html#sklearn.decomposition.KernelPCA.inverse_transform "(sklref에서)")은 커널 릿지에 의존해 PCA 기저의 샘플을 원래 특성 공간으로 매핑하는 함수를 학습합니다 [[Bakir2003]](#bakir2003). 따라서 [`KernelPCA.inverse_transform`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.KernelPCA.html#sklearn.decomposition.KernelPCA.inverse_transform "(sklref에서)")으로 얻은 재구성은 근사입니다. 자세한 내용은 아래에 링크된 예제를 참고하세요.

예제

- [Kernel PCA](https://scikit-learn.org/stable/auto_examples/decomposition/plot_kernel_pca.html#sphx-glr-auto-examples-decomposition-plot-kernel-pca-py "(sklref에서)")
- [Image denoising using kernel PCA](https://scikit-learn.org/stable/auto_examples/applications/plot_digits_denoising.html#sphx-glr-auto-examples-applications-plot-digits-denoising-py "(sklref에서)")

참고 문헌

[[Scholkopf1997](#id3)]

Schölkopf, Bernhard, Alexander Smola, and Klaus-Robert Müller.
[“Kernel principal component analysis.”](https://graphics.stanford.edu/courses/cs233-25-spring/ReferencedPapers/scholkopf_kernel.pdf)
International conference on artificial neural networks.
Springer, Berlin, Heidelberg, 1997.

[[Bakir2003](#id4)]

Bakır, Gökhan H., Jason Weston, and Bernhard Schölkopf.
[“Learning to find pre-images.”](https://papers.nips.cc/paper/2003/file/ac1ad983e08ad3304a97e147f522747e-Paper.pdf)
Advances in neural information processing systems 16 (2003): 449-456.

### 2.5.2.2. 커널 PCA의 솔버 선택하기

[`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")에서는 성분의 수가 특성의 수로 제한되지만, [`KernelPCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.KernelPCA.html#sklearn.decomposition.KernelPCA "(sklref에서)")에서는 성분의 수가 샘플의 수로 제한됩니다. 많은 실제 데이터셋에는 샘플이 많습니다! 이런 경우 데이터는 대부분 처음 몇 개의 성분으로 기술되므로(예: `n_components<=100`), 완전한 kPCA로 *모든* 성분을 찾는 것은 계산 시간의 낭비입니다. 다시 말해 커널 PCA 학습 과정에서 고윳값 분해되는 중심화된 그람 행렬의 유효 랭크는 그 크기보다 훨씬 작습니다. 이런 상황에서는 근사 고윳값 솔버가 정밀도를 거의 잃지 않으면서 속도를 높여 줄 수 있습니다.

고윳값 솔버

요청한 `n_components`의 수가 샘플 수에 비해 작으면, 선택적 매개변수 `eigen_solver='randomized'`를 사용해 계산 시간을 *상당히* 줄일 수 있습니다. 이는 더 짧은 시간에 근사해를 찾기 위해 무작위 분해 방법에 의존합니다.

무작위 [`KernelPCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.KernelPCA.html#sklearn.decomposition.KernelPCA "(sklref에서)")의 시간 복잡도는 `eigen_solver='dense'`로 구현된 정확한 방법의 \(O(n_{\mathrm{samples}}^3)\) 대신 \(O(n_{\mathrm{samples}}^2 \cdot n_{\mathrm{components}})\)입니다.

무작위 [`KernelPCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.KernelPCA.html#sklearn.decomposition.KernelPCA "(sklref에서)")의 메모리 사용량도 정확한 방법의 \(n_{\mathrm{samples}}^2\) 대신 \(2 \cdot n_{\mathrm{samples}} \cdot n_{\mathrm{components}}\)에 비례합니다.

참고: 이 기법은 [무작위 SVD를 사용한 PCA](#randomizedpca)에서와 같습니다.

위의 두 솔버 외에도 근사 분해를 얻는 다른 방법으로 `eigen_solver='arpack'`을 사용할 수 있습니다. 실제로 이 방법은 찾을 성분의 수가 극히 적을 때만 합리적인 실행 시간을 제공합니다. 원하는 성분의 수가 10 미만이고 샘플 수가 200을 초과하면 기본적으로 활성화됩니다. 자세한 내용은 [`KernelPCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.KernelPCA.html#sklearn.decomposition.KernelPCA "(sklref에서)")를 참고하세요.

참고 문헌

- *dense* 솔버: [scipy.linalg.eigh 문서](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.eigh.html)
- *randomized* 솔버:

  - [“Finding structure with randomness: Stochastic algorithms for constructing approximate matrix decompositions”](https://arxiv.org/abs/0909.4061)의 알고리즘 4.3, Halko, et al. (2009)
  - [“An implementation of a randomized algorithm
    for principal component analysis”](https://arxiv.org/abs/1412.3510)
    A. Szlam et al. (2014)
- *arpack* 솔버: [scipy.sparse.linalg.eigsh 문서](https://docs.scipy.org/doc/scipy/reference/generated/scipy.sparse.linalg.eigsh.html) R. B. Lehoucq, D. C. Sorensen, and C. Yang, (1998)

## 2.5.3. 절단 특잇값 분해와 잠재 의미 분석

[`TruncatedSVD`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.TruncatedSVD.html#sklearn.decomposition.TruncatedSVD "(sklref에서)")는 가장 큰 특잇값 \(k\)개만 계산하는 특잇값 분해(SVD)의 변형을 구현하며, 여기서 \(k\)는 사용자가 지정하는 매개변수입니다.

[`TruncatedSVD`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.TruncatedSVD.html#sklearn.decomposition.TruncatedSVD "(sklref에서)")는 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")와 매우 비슷하지만 행렬 \(X\)를 중심화할 필요가 없다는 점이 다릅니다. 특성값에서 \(X\)의 열별(특성별) 평균을 빼면, 결과 행렬에 대한 절단 SVD는 PCA와 같습니다.

절단 SVD와 잠재 의미 분석(LSA)에 관하여

([`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")나 [`TfidfVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfVectorizer.html#sklearn.feature_extraction.text.TfidfVectorizer "(sklref에서)")가 반환하는) 용어-문서 행렬에 절단 SVD를 적용하면 이 변환은 [잠재 의미 분석](https://nlp.stanford.edu/IR-book/pdf/18lsi.pdf)(LSA)이라고 합니다. 이런 행렬을 저차원의 “의미” 공간으로 변환하기 때문입니다. 특히 LSA는 동의어와 다의어(둘 다 대략 단어마다 여러 의미가 있다는 뜻입니다)의 영향을 줄이는 것으로 알려져 있습니다. 동의어와 다의어는 용어-문서 행렬을 지나치게 희소하게 만들고 코사인 유사도 같은 척도에서 유사도가 낮게 나오게 합니다.

참고

LSA는 잠재 의미 색인(latent semantic indexing, LSI)이라고도 하지만, 엄밀히 말하면 LSI는 정보 검색 목적의 영속적인 색인에 사용하는 것을 가리킵니다.

수학적으로, 훈련 샘플 \(X\)에 절단 SVD를 적용하면 저랭크 근사 \(X\)를 얻습니다.

\[X \approx X_k = U_k \Sigma_k V_k^\top\]

이 연산을 마치면 \(U_k \Sigma_k\)는 특성이 \(k\)개(API에서는 `n_components`라고 함)인 변환된 훈련 세트입니다.

테스트 세트 \(X\)도 변환하려면 \(V_k\)를 곱합니다.

\[X' = X V_k\]

참고

자연어 처리(NLP)와 정보 검색(IR) 문헌에서 LSA를 다룰 때는 대부분 행렬 \(X\)의 축을 바꾸어 형상을 `(n_features, n_samples)`로 합니다. 여기서는 scikit-learn API에 더 잘 맞는 다른 방식으로 LSA를 제시하지만, 찾아낸 특잇값은 같습니다.

[`TruncatedSVD`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.TruncatedSVD.html#sklearn.decomposition.TruncatedSVD "(sklref에서)") 변환기는 어떤 특성 행렬에서도 작동하지만, LSA/문서 처리 상황에서는 원시 빈도 카운트보다 tf-idf 행렬에 사용하는 것이 좋습니다. 특히 준선형 스케일링과 역문서 빈도를 켜서(`sublinear_tf=True, use_idf=True`) 특성값을 가우스 분포에 더 가깝게 만들어, 텍스트 데이터에 대한 LSA의 잘못된 가정을 보완해야 합니다.

예제

- [Clustering text documents using k-means](https://scikit-learn.org/stable/auto_examples/text/plot_document_clustering.html#sphx-glr-auto-examples-text-plot-document-clustering-py "(sklref에서)")

참고 문헌

- Christopher D. Manning, Prabhakar Raghavan and Hinrich Schütze (2008),
  *Introduction to Information Retrieval*, Cambridge University Press,
  chapter 18: [Matrix decompositions & latent semantic indexing](https://nlp.stanford.edu/IR-book/pdf/18lsi.pdf)

## 2.5.4. 사전 학습(Dictionary Learning)

### 2.5.4.1. 미리 계산된 사전을 사용한 희소 코딩

[`SparseCoder`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.SparseCoder.html#sklearn.decomposition.SparseCoder "(sklref에서)") 객체는 이산 웨이블릿 기저처럼 고정된 미리 계산된 사전에서 원자(atom)의 희소 선형 결합으로 신호를 변환하는 데 사용할 수 있는 추정기입니다. 따라서 이 객체는 `fit` 메서드를 구현하지 않습니다. 이 변환은 희소 코딩 문제, 즉 가능한 한 적은 사전 원자의 선형 결합으로 데이터의 표현을 찾는 것과 같습니다. 사전 학습의 모든 변형은 다음 변환 방법을 구현하며, `transform_method` 초기화 매개변수로 제어할 수 있습니다.

- 직교 정합 추구([직교 매칭 퍼슈트(OMP)](linear_model.md#omp))
- 최소각 회귀([최소각 회귀](linear_model.md#least-angle-regression))
- 최소각 회귀로 계산하는 라쏘
- 좌표 하강법을 사용하는 라쏘([라쏘](linear_model.md#lasso))
- 임곗값 처리

임곗값 처리는 매우 빠르지만 정확한 재구성을 만들지 않습니다. 문헌에서는 분류 작업에 유용한 것으로 나타났습니다. 이미지 재구성 작업에서는 직교 정합 추구가 가장 정확하고 편향되지 않은 재구성을 만듭니다.

사전 학습 객체는 `split_code` 매개변수를 통해 희소 코딩 결과에서 양숫값과 음숫값을 분리하는 기능을 제공합니다. 이는 지도 학습에 사용할 특성을 추출하는 데 사전 학습을 사용할 때 유용합니다. 학습 알고리즘이 특정 원자의 음의 적재값에 대응하는 양의 적재값과 다른 가중치를 할당할 수 있기 때문입니다.

단일 샘플의 분할 코드는 길이가 `2 * n_components`이며 다음 규칙으로 구성됩니다. 먼저 길이가 `n_components`인 일반 코드를 계산합니다. 그런 다음 `split_code`의 처음 `n_components`개 항목을 일반 코드 벡터의 양의 부분으로 채웁니다. 분할 코드의 후반부는 코드 벡터의 음의 부분을 양의 부호로 바꾸어 채웁니다. 따라서 split_code는 음수가 아닙니다.

예제

- [Sparse coding with a precomputed dictionary](https://scikit-learn.org/stable/auto_examples/decomposition/plot_sparse_coding.html#sphx-glr-auto-examples-decomposition-plot-sparse-coding-py "(sklref에서)")

### 2.5.4.2. 일반 사전 학습

사전 학습([`DictionaryLearning`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.DictionaryLearning.html#sklearn.decomposition.DictionaryLearning "(sklref에서)"))은 학습된 데이터를 희소하게 인코딩하는 데 좋은 성능을 내는 (보통 과완비인) 사전을 찾는 행렬 분해 문제입니다.

데이터를 과완비 사전에서 나온 원자의 희소 결합으로 표현하는 것은 포유류의 1차 시각 피질이 작동하는 방식이라고 여겨집니다. 이에 따라 이미지 패치에 적용한 사전 학습은 이미지 완성, 인페인팅, 잡음 제거 같은 이미지 처리 작업과 지도 인식 작업에서 좋은 결과를 내는 것으로 나타났습니다.

사전 학습은 사전을 고정한 것으로 보고 여러 라쏘 문제의 해로 희소 코드를 갱신하는 것과, 희소 코드에 가장 잘 맞도록 사전을 갱신하는 것을 번갈아 수행해 푸는 최적화 문제입니다.

\[\begin{split}(U^*, V^*) = \underset{U, V}{\operatorname{arg\,min\,}} & \frac{1}{2}
||X-UV||_{\text{Fro}}^2+\alpha||U||_{1,1} \\
\text{subject to } & ||V_k||_2 \leq 1 \text{ for all }
0 \leq k < n_{\mathrm{atoms}}\end{split}\]

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_002.png) [그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_007.png)**

\(||.||_{\text{Fro}}\)는 프로베니우스 노름을, \(||.||_{1,1}\)은 행렬의 모든 항목의 절댓값 합인 항목별 행렬 노름을 나타냅니다. 이런 절차로 사전을 학습시킨 다음의 변환은 모든 사전 학습 객체가 같은 구현을 공유하는 희소 코딩 단계일 뿐입니다([미리 계산된 사전을 사용한 희소 코딩](#sparsecoder) 참고).

데이터에 있을 수 있는 제약에 맞추기 위해 사전이나 코드 또는 둘 다를 양수로 제약할 수도 있습니다. 아래는 서로 다른 양수성 제약을 적용한 얼굴입니다. 빨간색은 음숫값을, 파란색은 양숫값을, 흰색은 0을 나타냅니다.

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_010.png) [그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_011.png)**

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_012.png) [그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_013.png)**

참고 문헌

- [“Online dictionary learning for sparse coding”](https://www.di.ens.fr/~fbach/mairal_icml09.pdf)
  J. Mairal, F. Bach, J. Ponce, G. Sapiro, 2009

### 2.5.4.3. 미니배치 사전 학습

[`MiniBatchDictionaryLearning`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.MiniBatchDictionaryLearning.html#sklearn.decomposition.MiniBatchDictionaryLearning "(sklref에서)")은 큰 데이터셋에 더 적합한, 더 빠르지만 덜 정확한 버전의 사전 학습 알고리즘을 구현합니다.

기본적으로 [`MiniBatchDictionaryLearning`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.MiniBatchDictionaryLearning.html#sklearn.decomposition.MiniBatchDictionaryLearning "(sklref에서)")은 데이터를 미니배치로 나누고, 지정된 반복 횟수 동안 미니배치를 순환하면서 온라인 방식으로 최적화합니다. 하지만 현재는 중단 조건을 구현하지 않습니다.

이 추정기는 미니배치를 한 번만 반복해 사전을 갱신하는 `partial_fit`도 구현합니다. 이는 처음부터 데이터를 쉽게 사용할 수 없거나 데이터가 메모리에 들어가지 않을 때 온라인 학습에 사용할 수 있습니다.

[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_dict_face_patches_001.png)

**사전 학습을 위한 군집화**

사전 학습을 사용해 (예를 들어 희소 코딩을 위한) 표현을 추출할 때, 군집화는 사전을 학습하는 좋은 대용이 될 수 있습니다. 예를 들어 [`MiniBatchKMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.MiniBatchKMeans.html#sklearn.cluster.MiniBatchKMeans "(sklref에서)") 추정기는 계산 효율이 좋으며 `partial_fit` 메서드로 온라인 학습을 구현합니다.

예: [Online learning of a dictionary of parts of faces](https://scikit-learn.org/stable/auto_examples/cluster/plot_dict_face_patches.html#sphx-glr-auto-examples-cluster-plot-dict-face-patches-py "(sklref에서)")

다음 이미지는 너구리 얼굴 이미지의 일부에서 추출한 4x4 픽셀 이미지 패치에서 학습한 사전의 모습을 보여 줍니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_image_denoising_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_image_denoising_001.png.webp)](https://scikit-learn.org/stable/auto_examples/decomposition/plot_image_denoising.html)

예제

- [Image denoising using dictionary learning](https://scikit-learn.org/stable/auto_examples/decomposition/plot_image_denoising.html#sphx-glr-auto-examples-decomposition-plot-image-denoising-py "(sklref에서)")

## 2.5.5. 요인 분석

비지도 학습에서는 데이터셋 \(X = \{x_1, x_2, \dots, x_n \}\)만 있습니다. 이 데이터셋을 수학적으로 어떻게 기술할 수 있을까요? \(X\)에 대한 매우 간단한 `연속 잠재 변수` 모델은 다음과 같습니다.

\[x_i = W h_i + \mu + \epsilon\]

벡터 \(h_i\)는 관측되지 않으므로 “잠재적”이라고 합니다. \(\epsilon\)은 평균이 0이고 공분산이 \(\Psi\)인 가우스 분포를 따르는 잡음 항으로 간주되며(즉 \(\epsilon \sim \mathcal{N}(0, \Psi)\)), \(\mu\)는 임의의 오프셋 벡터입니다. 이런 모델은 \(h_i\)에서 \(x_i\)가 생성되는 방식을 기술하므로 “생성적”이라고 합니다. 모든 \(x_i\)를 열로 사용해 행렬 \(\mathbf{X}\)를 만들고 모든 \(h_i\)를 행렬 \(\mathbf{H}\)의 열로 사용하면 (\(\mathbf{M}\)과 \(\mathbf{E}\)를 적절하게 정의해) 다음과 같이 쓸 수 있습니다.

\[\mathbf{X} = W \mathbf{H} + \mathbf{M} + \mathbf{E}\]

다시 말해 행렬 \(\mathbf{X}\)를 *분해*했습니다.

\(h_i\)가 주어지면 위 식은 자동으로 다음과 같은 확률적 해석을 의미합니다.

\[p(x_i|h_i) = \mathcal{N}(Wh_i + \mu, \Psi)\]

완전한 확률적 모델을 위해서는 잠재 변수 \(h\)의 사전 분포도 필요합니다. (가우스 분포의 좋은 성질에 기반한) 가장 간단한 가정은 \(h \sim \mathcal{N}(0, \mathbf{I})\)입니다. 그러면 \(x\)의 주변 분포로 다음과 같은 가우스 분포를 얻습니다.

\[p(x) = \mathcal{N}(\mu, WW^T + \Psi)\]

이제 추가 가정이 없다면 잠재 변수 \(h\)를 둔다는 발상은 불필요할 것입니다. \(x\)는 평균과 공분산으로 완전히 모델링할 수 있기 때문입니다. 이 두 매개변수 중 하나에 더 구체적인 구조를 부과해야 합니다. 간단한 추가 가정은 오차 공분산 \(\Psi\)의 구조에 관한 것입니다.

- \(\Psi = \sigma^2 \mathbf{I}\): 이 가정은 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")의 확률적 모델로 이어집니다.
- \(\Psi = \mathrm{diag}(\psi_1, \psi_2, \dots, \psi_n)\): 이 모델은 고전적인 통계 모델인 [`FactorAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.FactorAnalysis.html#sklearn.decomposition.FactorAnalysis "(sklref에서)")라고 합니다. 행렬 W는 “요인 적재 행렬”이라고도 합니다.

두 모델 모두 본질적으로 저랭크 공분산 행렬을 가진 가우스 분포를 추정합니다. 두 모델 모두 확률적이므로 더 복잡한 모델, 예를 들어 요인 분석기의 혼합(Mixture of Factor Analysers)에 통합할 수 있습니다. 잠재 변수에 비가우스 사전 분포를 가정하면 매우 다른 모델(예: [`FastICA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.FastICA.html#sklearn.decomposition.FastICA "(sklref에서)"))을 얻습니다.

요인 분석은 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")와 비슷한 성분(적재 행렬의 열)을 만들 *수 있습니다*. 하지만 이 성분에 대해 일반적으로 말할 수 있는 것은 없습니다(예를 들어 직교하는지 여부).

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_002.png) [그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_008.png)**

[`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")에 비해 요인 분석의 주요 장점은 입력 공간의 모든 방향에서 분산을 독립적으로 모델링할 수 있다는 것입니다(이분산 잡음).

[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_009.png)

이 덕분에 이분산 잡음이 있을 때 확률적 PCA보다 모델 선택을 더 잘할 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_pca_vs_fa_model_selection_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_pca_vs_fa_model_selection_002.png.webp)](https://scikit-learn.org/stable/auto_examples/decomposition/plot_pca_vs_fa_model_selection.html)

요인 분석 다음에는 보통 해석 가능성을 높이기 위해 (`rotation` 매개변수로) 요인을 회전하는 경우가 많습니다. 예를 들어 Varimax 회전은 제곱 적재값의 분산 합을 최대화합니다. 즉 각각 소수의 특성에만 영향을 받는 더 희소한 요인을 만드는 경향이 있습니다(“단순 구조”). 예를 들어 아래의 첫 번째 예제를 참고하세요.

예제

- [Factor Analysis (with rotation) to visualize patterns](https://scikit-learn.org/stable/auto_examples/decomposition/plot_varimax_fa.html#sphx-glr-auto-examples-decomposition-plot-varimax-fa-py "(sklref에서)")
- [Model selection with Probabilistic PCA and Factor Analysis (FA)](https://scikit-learn.org/stable/auto_examples/decomposition/plot_pca_vs_fa_model_selection.html#sphx-glr-auto-examples-decomposition-plot-pca-vs-fa-model-selection-py "(sklref에서)")

## 2.5.6. 독립 성분 분석(ICA)

독립 성분 분석은 다변량 신호를 최대한 독립적인 가법적 하위 성분으로 분리합니다. scikit-learn에서는 [`Fast ICA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.FastICA.html#sklearn.decomposition.FastICA "(sklref에서)") 알고리즘을 사용해 구현되어 있습니다. 보통 ICA는 차원 축소가 아니라 중첩된 신호를 분리하는 데 사용합니다. ICA 모델에는 잡음 항이 없으므로 모델이 올바르려면 백색화를 적용해야 합니다. 이는 `whiten` 인수를 사용해 내부적으로 하거나, PCA 변형 중 하나를 사용해 직접 할 수 있습니다.

전통적으로 아래 예에서처럼 섞인 신호를 분리하는 데(*블라인드 신호 분리*라고 알려진 문제) 사용됩니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_ica_blind_source_separation_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_ica_blind_source_separation_001.png.webp)](https://scikit-learn.org/stable/auto_examples/decomposition/plot_ica_blind_source_separation.html)

ICA는 어느 정도 희소성이 있는 성분을 찾는 또 다른 비선형 분해로도 사용할 수 있습니다.

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_002.png) [그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_004.png)**

예제

- [Blind source separation using FastICA](https://scikit-learn.org/stable/auto_examples/decomposition/plot_ica_blind_source_separation.html#sphx-glr-auto-examples-decomposition-plot-ica-blind-source-separation-py "(sklref에서)")
- [FastICA on 2D point clouds](https://scikit-learn.org/stable/auto_examples/decomposition/plot_ica_vs_pca.html#sphx-glr-auto-examples-decomposition-plot-ica-vs-pca-py "(sklref에서)")
- [Faces dataset decompositions](https://scikit-learn.org/stable/auto_examples/decomposition/plot_faces_decomposition.html#sphx-glr-auto-examples-decomposition-plot-faces-decomposition-py "(sklref에서)")

## 2.5.7. 비음수 행렬 분해(NMF 또는 NNMF)

### 2.5.7.1. 프로베니우스 노름을 사용하는 NMF

[`NMF`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.NMF.html#sklearn.decomposition.NMF "(sklref에서)") [[1]](#id13)는 데이터와 성분이 음수가 아니라고 가정하는 또 다른 분해 접근법입니다. 데이터 행렬에 음숫값이 없는 경우 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")나 그 변형 대신 [`NMF`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.NMF.html#sklearn.decomposition.NMF "(sklref에서)")를 사용할 수 있습니다. \(X\)와 행렬 곱 \(WH\) 사이의 거리 \(d\)를 최적화해, 샘플 \(X\)를 음이 아닌 요소로 이루어진 두 행렬 \(W\)와 \(H\)로 분해합니다. 가장 널리 사용되는 거리 함수는 유클리드 노름을 행렬로 자연스럽게 확장한 제곱 프로베니우스 노름입니다.

\[d_{\mathrm{Fro}}(X, Y) = \frac{1}{2} ||X - Y||_{\mathrm{Fro}}^2 = \frac{1}{2} \sum_{i,j} (X_{ij} - {Y}_{ij})^2\]

[`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")와 달리 벡터의 표현은 빼지 않고 성분을 중첩하는 가법적인 방식으로 얻습니다. 이런 가법 모델은 이미지와 텍스트를 표현하는 데 효율적입니다.

[Hoyer, 2004] [[2]](#id14)에서는 신중하게 제약을 두면 [`NMF`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.NMF.html#sklearn.decomposition.NMF "(sklref에서)")가 데이터셋의 부분 기반 표현을 만들어 해석 가능한 모델이 될 수 있음을 관찰했습니다. 다음 예는 Olivetti faces 데이터셋의 이미지에서 [`NMF`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.NMF.html#sklearn.decomposition.NMF "(sklref에서)")가 찾은 희소 성분 16개를 PCA 고유얼굴과 비교해 보여 줍니다.

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_002.png) [그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_faces_decomposition_003.png)**

`init` 어트리뷰트는 적용할 초기화 방법을 결정하며, 이는 방법의 성능에 큰 영향을 줍니다. [`NMF`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.NMF.html#sklearn.decomposition.NMF "(sklref에서)")는 비음수 이중 특잇값 분해(Nonnegative Double Singular Value Decomposition) 방법을 구현합니다. NNDSVD [[4]](#id15)는 두 번의 SVD 과정에 기반합니다. 하나는 데이터 행렬을 근사하고, 다른 하나는 랭크 1 행렬의 대수적 성질을 활용해 결과로 얻은 부분 SVD 인자의 양수 부분을 근사합니다. 기본 NNDSVD 알고리즘은 희소 분해에 더 적합합니다. 밀집인 경우에는 그 변형인 NNDSVDa(모든 0을 데이터의 전체 요소 평균으로 설정함)와 NNDSVDar(0을 데이터의 평균을 100으로 나눈 값보다 작은 무작위 섭동으로 설정함)를 권장합니다.

곱셈 갱신(‘mu’) 솔버는 초기화에 있는 0을 갱신할 수 없으므로, 0을 많이 만드는 기본 NNDSVD 알고리즘과 함께 사용하면 결과가 더 나쁩니다. 이 경우에는 NNDSVDa나 NNDSVDar를 사용하는 것이 좋습니다.

[`NMF`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.NMF.html#sklearn.decomposition.NMF "(sklref에서)")는 `init="random"`으로 설정해 올바르게 스케일링된 무작위 비음수 행렬로 초기화할 수도 있습니다. 재현성을 제어하기 위해 정수 시드나 `RandomState`를 `random_state`에 전달할 수도 있습니다.

[`NMF`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.NMF.html#sklearn.decomposition.NMF "(sklref에서)")에서는 모델을 규제하기 위해 손실 함수에 L1 사전 항과 L2 사전 항을 추가할 수 있습니다. L2 사전 항은 프로베니우스 노름을 사용하고, L1 사전 항은 요소별 L1 노름을 사용합니다. [`ElasticNet`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNet.html#sklearn.linear_model.ElasticNet "(sklref에서)")에서와 같이 L1과 L2의 조합은 `l1_ratio`(\(\rho\)) 매개변수로, 규제의 강도는 `alpha_W`와 `alpha_H`(\(\alpha_W\)와 \(\alpha_H\)) 매개변수로 제어합니다. 서로에 대한 영향과 데이터 적합 항에 대한 영향의 균형을 훈련 세트의 크기와 가능한 한 무관하게 유지하기 위해, 사전 항은 `H`의 경우 샘플 수(\(n\_samples\))로, `W`의 경우 특성 수(\(n\_features\))로 스케일링됩니다. 그러면 사전 항은 다음과 같습니다.

\[(\alpha_W \rho ||W||_1 + \frac{\alpha_W(1-\rho)}{2} ||W||_{\mathrm{Fro}} ^ 2) * n\_features
+ (\alpha_H \rho ||H||_1 + \frac{\alpha_H(1-\rho)}{2} ||H||_{\mathrm{Fro}} ^ 2) * n\_samples\]

그리고 규제된 목적 함수는 다음과 같습니다.

\[d_{\mathrm{Fro}}(X, WH)
+ (\alpha_W \rho ||W||_1 + \frac{\alpha_W(1-\rho)}{2} ||W||_{\mathrm{Fro}} ^ 2) * n\_features
+ (\alpha_H \rho ||H||_1 + \frac{\alpha_H(1-\rho)}{2} ||H||_{\mathrm{Fro}} ^ 2) * n\_samples\]

### 2.5.7.2. 베타 발산을 사용하는 NMF

앞에서 설명한 것처럼 가장 널리 사용되는 거리 함수는 유클리드 노름을 행렬로 자연스럽게 확장한 제곱 프로베니우스 노름입니다.

\[d_{\mathrm{Fro}}(X, Y) = \frac{1}{2} ||X - Y||_{Fro}^2 = \frac{1}{2} \sum_{i,j} (X_{ij} - {Y}_{ij})^2\]

NMF에는 다른 거리 함수도 사용할 수 있습니다. 예를 들어 I-발산이라고도 하는 (일반화된) 쿨백-라이블러(KL) 발산이 있습니다.

\[d_{KL}(X, Y) = \sum_{i,j} (X_{ij} \log(\frac{X_{ij}}{Y_{ij}}) - X_{ij} + Y_{ij})\]

또는 이타쿠라-사이토(IS) 발산이 있습니다.

\[d_{IS}(X, Y) = \sum_{i,j} (\frac{X_{ij}}{Y_{ij}} - \log(\frac{X_{ij}}{Y_{ij}}) - 1)\]

이 세 거리는 각각 \(\beta = 2, 1, 0\)인 베타 발산 계열의 특수한 경우입니다 [[6]](#id17). 베타 발산은 다음과 같이 정의됩니다.

\[d_{\beta}(X, Y) = \sum_{i,j} \frac{1}{\beta(\beta - 1)}(X_{ij}^\beta + (\beta-1)Y_{ij}^\beta - \beta X_{ij} Y_{ij}^{\beta - 1})\]

[![../../../../scikit-learn/_images/beta_divergence.png.webp](../../../scikit-learn/_images/beta_divergence.png.webp)](../../../scikit-learn/_images/beta_divergence.png.webp)

이 정의는 \(\beta \in (0; 1)\)이면 유효하지 않지만, 각각 \(d_{KL}\)과 \(d_{IS}\)의 정의로 연속적으로 확장할 수 있습니다.

NMF에 구현된 솔버

[`NMF`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.NMF.html#sklearn.decomposition.NMF "(sklref에서)")는 좌표 하강법(‘cd’) [[5]](#id16)과 곱셈 갱신(‘mu’) [[6]](#id17)을 사용하는 두 가지 솔버를 구현합니다. ‘mu’ 솔버는 프로베니우스 노름(\(\beta=2\)), (일반화된) 쿨백-라이블러 발산(\(\beta=1\)), 이타쿠라-사이토 발산(\(\beta=0\))을 포함해 모든 베타 발산을 최적화할 수 있습니다. \(\beta \in (1; 2)\)이면 ‘mu’ 솔버는 다른 \(\beta\) 값에서보다 상당히 빠릅니다. 또한 \(\beta\)가 음수(또는 0, 즉 ‘itakura-saito’)이면 입력 행렬에 0인 값이 있을 수 없습니다.

‘cd’ 솔버는 프로베니우스 노름만 최적화할 수 있습니다. NMF가 근본적으로 볼록하지 않으므로, 같은 거리 함수를 최적화하더라도 솔버에 따라 서로 다른 최솟값에 수렴할 수 있습니다.

NMF는 행렬 W를 반환하는 `fit_transform` 메서드와 함께 사용하는 것이 가장 좋습니다. 행렬 H는 학습된 모델의 `components_` 어트리뷰트에 저장됩니다. `transform` 메서드는 이 저장된 성분에 기반해 새로운 행렬 X_new를 분해합니다:

```python
>>> import numpy as np
>>> X = np.array([[1, 1], [2, 1], [3, 1.2], [4, 1], [5, 0.8], [6, 1]])
>>> from sklearn.decomposition import NMF
>>> model = NMF(n_components=2, init='random', random_state=0)
>>> W = model.fit_transform(X)
>>> H = model.components_
>>> X_new = np.array([[1, 0], [1, 6.1], [1, 0], [1, 4], [3.2, 1], [0, 4]])
>>> W_new = model.transform(X_new)
```

예제

- [Faces dataset decompositions](https://scikit-learn.org/stable/auto_examples/decomposition/plot_faces_decomposition.html#sphx-glr-auto-examples-decomposition-plot-faces-decomposition-py "(sklref에서)")
- [Topic extraction with Non-negative Matrix Factorization and Latent Dirichlet Allocation](https://scikit-learn.org/stable/auto_examples/applications/plot_topics_extraction_with_nmf_lda.html#sphx-glr-auto-examples-applications-plot-topics-extraction-with-nmf-lda-py "(sklref에서)")

### 2.5.7.3. 미니배치 비음수 행렬 분해

[`MiniBatchNMF`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.MiniBatchNMF.html#sklearn.decomposition.MiniBatchNMF "(sklref에서)") [[7]](#id18)는 큰 데이터셋에 더 적합한, 더 빠르지만 덜 정확한 버전의 비음수 행렬 분해(즉 [`NMF`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.NMF.html#sklearn.decomposition.NMF "(sklref에서)"))를 구현합니다.

기본적으로 [`MiniBatchNMF`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.MiniBatchNMF.html#sklearn.decomposition.MiniBatchNMF "(sklref에서)")는 데이터를 미니배치로 나누고, 지정된 반복 횟수 동안 미니배치를 순환하면서 온라인 방식으로 NMF 모델을 최적화합니다. `batch_size` 매개변수는 배치의 크기를 제어합니다.

미니배치 알고리즘의 속도를 높이기 위해 과거 배치의 스케일을 조정해 새로운 배치보다 덜 중요하게 만들 수도 있습니다. 이는 `forget_factor` 매개변수로 제어하는 이른바 망각 인자를 도입해 수행합니다.

이 추정기는 미니배치를 한 번만 반복해 `H`를 갱신하는 `partial_fit`도 구현합니다. 이는 처음부터 데이터를 쉽게 사용할 수 없거나 데이터가 메모리에 들어가지 않을 때 온라인 학습에 사용할 수 있습니다.

참고 문헌

[[1](#id6)]

[“Learning the parts of objects by non-negative matrix factorization”](https://www.cs.columbia.edu/~blei/fogm/2020F/readings/LeeSeung1999.pdf)
D. Lee, S. Seung, 1999

[[2](#id7)]

[“Non-negative Matrix Factorization with Sparseness Constraints”](https://www.jmlr.org/papers/volume5/hoyer04a/hoyer04a.pdf)
P. Hoyer, 2004

[[4](#id8)]

[“SVD based initialization: A head start for nonnegative
matrix factorization”](https://user.it.uu.se/~milga730/histo/before2011august/Boutsidis.pdf)
C. Boutsidis, E. Gallopoulos, 2008

[[5](#id10)]

[“Fast local algorithms for large scale nonnegative matrix and tensor
factorizations.”](https://www.researchgate.net/profile/Anh-Huy-Phan/publication/220241471_Fast_Local_Algorithms_for_Large_Scale_Nonnegative_Matrix_and_Tensor_Factorizations)
A. Cichocki, A. Phan, 2009

[6]
([1](#id9),[2](#id11))

[“Algorithms for nonnegative matrix factorization with
the beta-divergence”](https://arxiv.org/abs/1010.1763)
C. Fevotte, J. Idier, 2011

[[7](#id12)]

[“Online algorithms for nonnegative matrix factorization with the
Itakura-Saito divergence”](https://arxiv.org/abs/1106.4198)
A. Lefevre, F. Bach, C. Fevotte, 2011

## 2.5.8. 잠재 디리클레 할당(LDA)

잠재 디리클레 할당은 텍스트 말뭉치 같은 이산 데이터셋의 모음을 위한 생성적 확률 모델입니다. 문서 모음에서 추상적인 토픽을 발견하는 데 사용하는 토픽 모델이기도 합니다.

LDA의 그래프 모델은 세 수준으로 이루어진 생성 모델입니다.

![../../../../scikit-learn/_images/lda_model_graph.png.webp](../../../scikit-learn/_images/lda_model_graph.png.webp)

위 그래프 모델에 제시된 표기법에 관한 참고 사항은 다음과 같으며, Hoffman et al. (2013)에서 찾을 수 있습니다.

- 말뭉치는 문서 \(D\)개의 모음입니다.
- 문서 \(d \in D\)는 단어 \(N_d\)개의 시퀀스입니다.
- 말뭉치에는 토픽이 \(K\)개 있습니다.
- 상자는 반복 샘플링을 나타냅니다.

그래프 모델에서 각 노드는 확률 변수이며 생성 과정에서 역할을 합니다. 음영이 있는 노드는 관측된 변수를, 음영이 없는 노드는 숨겨진(잠재) 변수를 나타냅니다. 이 경우 말뭉치의 단어가 관측하는 유일한 데이터입니다. 잠재 변수는 말뭉치에서 토픽의 무작위 혼합과 문서에서 단어의 분포를 결정합니다. LDA의 목표는 관측된 단어를 사용해 숨겨진 토픽 구조를 추론하는 것입니다.

텍스트 말뭉치 모델링에 관한 세부 사항

텍스트 말뭉치를 모델링할 때 모델은 문서가 \(D\)개이고 토픽이 \(K\)개인 말뭉치에 대해 다음과 같은 생성 과정을 가정합니다. 여기서 \(K\)는 API의 `n_components`에 해당합니다.

1. 각 토픽 \(k \in K\)에 대해 \(\beta_k \sim \mathrm{Dirichlet}(\eta)\)를 추출합니다. 이는 단어에 대한 분포, 즉 토픽 \(k\)에 단어가 나타날 확률을 제공합니다. \(\eta\)는 `topic_word_prior`에 해당합니다.
2. 각 문서 \(d \in D\)에 대해 토픽 비율 \(\theta_d \sim \mathrm{Dirichlet}(\alpha)\)를 추출합니다. \(\alpha\)는 `doc_topic_prior`에 해당합니다.
3. 문서 \(d\)의 각 단어 \(n=1,\cdots,N_d\)에 대해 다음을 수행합니다.

   1. 토픽 할당 \(z_{dn} \sim \mathrm{Multinomial} (\theta_d)\)를 추출합니다
   2. 관측되는 단어 \(w_{dn} \sim \mathrm{Multinomial} (\beta_{z_{dn}})\)을 추출합니다

매개변수 추정을 위한 사후 분포는 다음과 같습니다.

\[p(z, \theta, \beta |w, \alpha, \eta) =
\frac{p(z, \theta, \beta|\alpha, \eta)}{p(w|\alpha, \eta)}\]

사후 분포는 계산하기 어려우므로, 변분 베이즈 방법은 더 단순한 분포 \(q(z,\theta,\beta | \lambda, \phi, \gamma)\)를 사용해 근사합니다. 변분 매개변수 \(\lambda\), \(\phi\), \(\gamma\)는 증거 하한(Evidence Lower Bound, ELBO)을 최대화하도록 최적화됩니다.

\[\log\: P(w | \alpha, \eta) \geq L(w,\phi,\gamma,\lambda) \overset{\triangle}{=}
E_{q}[\log\:p(w,z,\theta,\beta|\alpha,\eta)] - E_{q}[\log\:q(z, \theta, \beta)]\]

ELBO를 최대화하는 것은 \(q(z,\theta,\beta)\)와 참 사후 분포 \(p(z, \theta, \beta |w, \alpha, \eta)\) 사이의 쿨백-라이블러(KL) 발산을 최소화하는 것과 같습니다.

[`LatentDirichletAllocation`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.LatentDirichletAllocation.html#sklearn.decomposition.LatentDirichletAllocation "(sklref에서)")은 온라인 변분 베이즈 알고리즘을 구현하며 온라인 갱신 방법과 배치 갱신 방법을 모두 지원합니다. 배치 방법은 데이터를 한 번 모두 훑을 때마다 변분 변수를 갱신하는 반면, 온라인 방법은 미니배치 데이터 포인트에서 변분 변수를 갱신합니다.

참고

온라인 방법은 국소 최적점으로 수렴하는 것이 보장되지만, 최적점의 품질과 수렴 속도는 미니배치 크기와 학습률 설정에 관련된 어트리뷰트에 따라 달라질 수 있습니다.

[`LatentDirichletAllocation`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.LatentDirichletAllocation.html#sklearn.decomposition.LatentDirichletAllocation "(sklref에서)")을 “문서-용어” 행렬에 적용하면 행렬이 “토픽-용어” 행렬과 “문서-토픽” 행렬로 분해됩니다. “토픽-용어” 행렬은 모델에 `components_`로 저장되며, “문서-토픽” 행렬은 `transform` 메서드로 계산할 수 있습니다.

[`LatentDirichletAllocation`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.LatentDirichletAllocation.html#sklearn.decomposition.LatentDirichletAllocation "(sklref에서)")은 `partial_fit` 메서드도 구현합니다. 이는 데이터를 순차적으로 가져올 수 있을 때 사용합니다.

예제

- [Topic extraction with Non-negative Matrix Factorization and Latent Dirichlet Allocation](https://scikit-learn.org/stable/auto_examples/applications/plot_topics_extraction_with_nmf_lda.html#sphx-glr-auto-examples-applications-plot-topics-extraction-with-nmf-lda-py "(sklref에서)")

참고 문헌

- [“Latent Dirichlet Allocation”](https://www.jmlr.org/papers/volume3/blei03a/blei03a.pdf)
  D. Blei, A. Ng, M. Jordan, 2003
- [“Online Learning for Latent Dirichlet Allocation”](https://papers.nips.cc/paper/3902-online-learning-for-latent-dirichlet-allocation.pdf)
  M. Hoffman, D. Blei, F. Bach, 2010
- [“Stochastic Variational Inference”](https://www.cs.columbia.edu/~blei/papers/HoffmanBleiWangPaisley2013.pdf)
  M. Hoffman, D. Blei, C. Wang, J. Paisley, 2013
- [“The varimax criterion for analytic rotation in factor analysis”](https://link.springer.com/article/10.1007%2FBF02289233)
  H. F. Kaiser, 1958

이웃 성분 분석을 사용한 차원 축소는 [차원 축소](neighbors.md#nca-dim-reduction)도 참고하세요.
