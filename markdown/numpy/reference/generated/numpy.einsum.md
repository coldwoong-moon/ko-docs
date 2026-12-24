<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.einsum.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.einsum

**numpy.einsum(*subscripts*, operands*, *out=None*, *dtype=None*, *order='K'*, *casting='safe'*, *optimize=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/einsumfunc.py#L1242-L1647)**
  피연산자에 대해 아인슈타인 합 규약을 평가합니다.

  아인슈타인 합 규약을 사용하면 일반적인 다차원 선형대수 배열 연산을 간단하게 표현할 수 있습니다. *암시적* 모드에서 [`einsum`](#numpy.einsum "numpy.einsum")은 이러한 값을 계산합니다.

  *명시적* 모드에서 [`einsum`](#numpy.einsum "numpy.einsum")은 지정한 첨자 레이블에 대한 합산을 비활성화하거나 강제함으로써, 고전적인 아인슈타인 합 연산으로 볼 수 없는 다른 배열 연산도 계산할 수 있는 유연성을 추가로 제공합니다.

  자세한 설명은 참고 사항과 예제를 참고하세요.

  **매개변수:**
    **subscripts : str**
      합산할 첨자를 쉼표로 구분된 첨자 레이블 목록으로 지정합니다. 정확한 출력 형태의 첨자 레이블과 함께 명시적 표시자 ‘->’를 포함하지 않으면 암시적(고전적인 아인슈타인 합) 계산을 수행합니다.

    **operands : list of array_like**
      연산할 배열입니다.

    **out : ndarray, optional**
      지정하면 이 배열에 계산 결과를 담습니다.

    **dtype : {data-type, None}, optional**
      지정하면 계산에 지정한 데이터 타입을 강제로 사용합니다. 변환을 허용하려면 더 관대한 *casting* 매개변수도 지정해야 할 수 있다는 점에 유의하세요. 기본값은 None입니다.

    **order : {‘C’, ‘F’, ‘A’, ‘K’}, optional**
      출력의 메모리 레이아웃을 제어합니다. ‘C’는 C 연속이어야 한다는 뜻입니다. ‘F’는 Fortran 연속이어야 한다는 뜻입니다. ‘A’는 입력이 모두 ‘F’이면 ‘F’, 아니면 ‘C’여야 한다는 뜻입니다. ‘K’는 임의로 순열된 축을 포함하여 입력의 레이아웃에 최대한 가까워야 한다는 뜻입니다. 기본값은 ‘K’입니다.

    **casting : {‘no’, ‘equiv’, ‘safe’, ‘same_kind’, ‘unsafe’}, 선택 사항**
      어떤 종류의 데이터 캐스팅이 일어날 수 있는지 제어합니다. ‘unsafe’로 설정하면 누적에 악영향을 줄 수 있으므로 권장하지 않습니다.

      - ‘no’는 데이터 타입을 전혀 캐스팅하지 않아야 한다는 뜻입니다.
      - ‘equiv’는 바이트 순서 변경만 허용한다는 뜻입니다.
      - ‘safe’는 값을 보존할 수 있는 캐스팅만 허용한다는 뜻입니다.
      - ‘same_kind’는 안전한 캐스팅이나 float64에서 float32로의 변환처럼 같은 종류 안의 캐스팅만 허용한다는 뜻입니다.
      - ‘unsafe’는 모든 데이터 변환을 허용한다는 뜻입니다.

      기본값은 ‘safe’입니다.

    **optimize : {False, True, ‘greedy’, ‘optimal’}, optional**
      중간 최적화를 수행할지 제어합니다. False이면 최적화를 수행하지 않으며, True이면 기본적으로 ‘greedy’ 알고리즘을 사용합니다. `np.einsum_path` 함수에서 얻은 명시적 축약 목록도 받습니다. 자세한 내용은 `np.einsum_path`를 참고하세요. 기본값은 False입니다.

  **반환값:**
    **output : ndarray**
      아인슈타인 합 규약에 따른 계산 결과입니다.

  더 보기

  **[`einsum_path`](https://numpy.org/doc/2.5/reference/generated/numpy.einsum_path.html#numpy.einsum_path "(numpyref에서)"), [`dot`](numpy.dot.md#numpy.dot "numpy.dot"), [`inner`](numpy.inner.md#numpy.inner "numpy.inner"), [`outer`](numpy.outer.md#numpy.outer "numpy.outer"), [`tensordot`](numpy.tensordot.md#numpy.tensordot "numpy.tensordot"), [`linalg.multi_dot`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.multi_dot.html#numpy.linalg.multi_dot "(numpyref에서)")**

  **[`einsum`](#numpy.einsum "numpy.einsum")**
    [einops](https://github.com/arogozhnikov/einops) 패키지는 비슷하면서 더 서술적인 인터페이스를 제공하며, transpose, reshape/flatten, repeat/tile, squeeze/unsqueeze, 축소 같은 추가 연산을 지원합니다. [opt_einsum](https://optimized-einsum.readthedocs.io/en/stable/)은 einsum과 비슷한 식의 축약 순서를 백엔드에 구애받지 않고 최적화합니다.

  참고 사항

  아인슈타인 합 규약을 사용하면 많은 다차원 선형대수 배열 연산을 계산할 수 있습니다. [`einsum`](#numpy.einsum "numpy.einsum")은 이를 간결하게 표현하는 방법을 제공합니다.

  [`einsum`](#numpy.einsum "numpy.einsum")으로 계산할 수 있는 연산의 일부를 예제와 함께 아래에 나열합니다.

  - 배열의 대각합, [`numpy.trace`](numpy.trace.md#numpy.trace "numpy.trace").
  - 대각선 반환, [`numpy.diag`](numpy.diag.md#numpy.diag "numpy.diag").
  - 배열 축 합산, [`numpy.sum`](numpy.sum.md#numpy.sum "numpy.sum").
  - 전치와 순열, [`numpy.transpose`](numpy.transpose.md#numpy.transpose "numpy.transpose").
  - **행렬 곱셈과 점곱, [`numpy.matmul`](numpy.matmul.md#numpy.matmul "numpy.matmul")**
      [`numpy.dot`](numpy.dot.md#numpy.dot "numpy.dot").
  - **벡터의 내적과 외적(outer product), [`numpy.inner`](numpy.inner.md#numpy.inner "numpy.inner")**
      [`numpy.outer`](numpy.outer.md#numpy.outer "numpy.outer").
  - **브로드캐스팅, 요소별 곱셈과 스칼라 곱셈,**
      [`numpy.multiply`](numpy.multiply.md#numpy.multiply "numpy.multiply").
  - 텐서 축약, [`numpy.tensordot`](numpy.tensordot.md#numpy.tensordot "numpy.tensordot").
  - **효율적인 계산 순서로 수행하는 연쇄 배열 연산,**
      [`numpy.einsum_path`](https://numpy.org/doc/2.5/reference/generated/numpy.einsum_path.html#numpy.einsum_path "(numpyref에서)").

  첨자 문자열은 쉼표로 구분된 첨자 레이블 목록이며, 각 레이블은 해당 피연산자의 차원을 가리킵니다. 레이블이 반복되면 합산하므로 `np.einsum('i,i', a, b)`는 [`np.inner(a,b)`](numpy.inner.md#numpy.inner "numpy.inner")와 동등합니다. 레이블이 한 번만 나타나면 합산하지 않으므로 `np.einsum('i', a)`는 변경 없이 `a`의 뷰를 만듭니다. 또 다른 예인 `np.einsum('ij,jk', a, b)`는 전통적인 행렬 곱셈을 기술하며 [`np.matmul(a,b)`](numpy.matmul.md#numpy.matmul "numpy.matmul")과 동등합니다. 한 피연산자에서 첨자 레이블이 반복되면 대각선을 취합니다. 예를 들어 `np.einsum('ii', a)`는 [`np.trace(a)`](numpy.trace.md#numpy.trace "numpy.trace")와 동등합니다.

  *암시적 모드*에서는 출력의 축이 알파벳순으로 재정렬되므로 어떤 첨자를 선택하는지가 중요합니다. 즉, `np.einsum('ij', a)`는 2차원 배열에 영향을 주지 않지만 `np.einsum('ji', a)`는 전치를 취합니다. 또한 `np.einsum('ij,jk', a, b)`는 행렬 곱셈을 반환하지만, 첨자 ‘h’가 첨자 ‘i’보다 앞서므로 `np.einsum('ij,jh', a, b)`는 그 곱셈의 전치를 반환합니다.

  *명시적 모드*에서는 출력 첨자 레이블을 지정하여 출력을 직접 제어할 수 있습니다. 이를 위해서는 식별자 ‘->’와 출력 첨자 레이블 목록이 필요합니다. 이 기능은 필요할 때 합산을 비활성화하거나 강제할 수 있으므로 함수의 유연성을 높입니다. `a`가 1차원 배열이면 `np.einsum('i->', a)` 호출은 [`np.sum(a)`](numpy.sum.md#numpy.sum "numpy.sum")과 같고, `a`가 정사각 2차원 배열이면 `np.einsum('ii->i', a)`는 [`np.diag(a)`](numpy.diag.md#numpy.diag "numpy.diag")와 같습니다. 차이점은 [`einsum`](#numpy.einsum "numpy.einsum")이 기본적으로 브로드캐스팅을 허용하지 않는다는 것입니다. 또한 `np.einsum('ij,jh->ih', a, b)`는 출력 첨자 레이블의 순서를 직접 지정하므로, 위의 암시적 모드 예와 달리 행렬 곱셈을 반환합니다.

  브로드캐스팅을 활성화하고 제어하려면 줄임표를 사용하세요. `np.einsum('...ii->...i', a)`처럼 각 항의 왼쪽에 줄임표를 추가하면 기본 NumPy 방식의 브로드캐스팅을 수행합니다. `np.einsum('...i->...', a)`는 임의의 형상을 가진 배열 `a`에 대해 [`np.sum(a, axis=-1)`](numpy.sum.md#numpy.sum "numpy.sum")과 같습니다. 첫 번째 축과 마지막 축을 따라 대각합을 구하려면 `np.einsum('i...i', a)`를 사용하면 되고, 가장 오른쪽 인덱스 대신 가장 왼쪽 인덱스로 행렬 간 곱을 구하려면 `np.einsum('ij...,jk...->ik...', a, b)`를 사용하면 됩니다.

  피연산자가 하나뿐이고 합산하는 축이 없으며 출력 매개변수도 지정하지 않으면, 새 배열 대신 피연산자의 뷰를 반환합니다. 따라서 `np.einsum('ii->i', a)`로 대각선을 취하면 뷰가 만들어집니다(버전 1.10.0에서 변경됨).

  [`einsum`](#numpy.einsum "numpy.einsum")은 첨자와 피연산자를 `einsum(op0, sublist0, op1, sublist1, ..., [sublistout])`으로 지정하는 다른 방법도 제공합니다. 이 형식에서 출력 형상을 지정하지 않으면 [`einsum`](#numpy.einsum "numpy.einsum")은 암시적 모드로 계산하고, 그렇지 않으면 명시적으로 수행합니다. 아래 예제에는 두 가지 매개변수 방식에 해당하는 [`einsum`](#numpy.einsum "numpy.einsum") 호출이 있습니다.

  이제 입력 배열이 쓰기 가능하면 einsum이 반환하는 뷰도 쓰기 가능합니다. 예를 들어 `np.einsum('ijk...->kji...', a)`는 이제 [`np.swapaxes(a, 0, 2)`](numpy.swapaxes.md#numpy.swapaxes "numpy.swapaxes")와 효과가 같고, `np.einsum('ii->i', a)`는 2차원 배열 대각선의 쓰기 가능한 뷰를 반환합니다.

  einsum 식의 축약 순서를 최적화하는 `optimize` 인수를 추가했습니다. 피연산자가 셋 이상인 축약에서는 계산 중 메모리 사용량이 늘어나는 대신 계산 효율을 크게 높일 수 있습니다.

  보통 ‘greedy’ 알고리즘을 적용하며, 경험적 테스트에 따르면 대부분의 경우 최적 경로를 반환합니다. 일부 경우에는 ‘optimal’이 비용이 더 큰 완전 탐색을 통해 가장 좋은 경로를 반환합니다. 반복 계산에서는 최적 경로를 한 번 계산한 뒤 그 경로를 인수로 제공하여 재사용하는 것이 좋을 수 있습니다. 예제는 아래에 있습니다.

  자세한 내용은 [`numpy.einsum_path`](https://numpy.org/doc/2.5/reference/generated/numpy.einsum_path.html#numpy.einsum_path "(numpyref에서)")를 참고하세요.

  예제

  ```python
  >>> a = np.arange(25).reshape(5,5)
  >>> b = np.arange(5)
  >>> c = np.arange(6).reshape(2,3)
  ```

  행렬의 대각합:

  ```python
  >>> np.einsum('ii', a)
  60
  >>> np.einsum(a, [0,0])
  60
  >>> np.trace(a)
  60
  ```

  대각선 추출(명시적 형태 필요):

  ```python
  >>> np.einsum('ii->i', a)
  array([ 0,  6, 12, 18, 24])
  >>> np.einsum(a, [0,0], [0])
  array([ 0,  6, 12, 18, 24])
  >>> np.diag(a)
  array([ 0,  6, 12, 18, 24])
  ```

  한 축에 대한 합산(명시적 형태 필요):

  ```python
  >>> np.einsum('ij->i', a)
  array([ 10,  35,  60,  85, 110])
  >>> np.einsum(a, [0,1], [0])
  array([ 10,  35,  60,  85, 110])
  >>> np.sum(a, axis=1)
  array([ 10,  35,  60,  85, 110])
  ```

  더 높은 차원의 배열에서는 줄임표를 사용하여 단일 축을 합산할 수 있습니다.

  ```python
  >>> np.einsum('...j->...', a)
  array([ 10,  35,  60,  85, 110])
  >>> np.einsum(a, [Ellipsis,1], [Ellipsis])
  array([ 10,  35,  60,  85, 110])
  ```

  행렬의 전치를 계산하거나 임의 개수의 축을 재정렬합니다.

  ```python
  >>> np.einsum('ji', c)
  array([[0, 3],
         [1, 4],
         [2, 5]])
  >>> np.einsum('ij->ji', c)
  array([[0, 3],
         [1, 4],
         [2, 5]])
  >>> np.einsum(c, [1,0])
  array([[0, 3],
         [1, 4],
         [2, 5]])
  >>> np.transpose(c)
  array([[0, 3],
         [1, 4],
         [2, 5]])
  ```

  벡터의 내적:

  ```python
  >>> np.einsum('i,i', b, b)
  30
  >>> np.einsum(b, [0], b, [0])
  30
  >>> np.inner(b,b)
  30
  ```

  행렬과 벡터의 곱셈:

  ```python
  >>> np.einsum('ij,j', a, b)
  array([ 30,  80, 130, 180, 230])
  >>> np.einsum(a, [0,1], b, [1])
  array([ 30,  80, 130, 180, 230])
  >>> np.dot(a, b)
  array([ 30,  80, 130, 180, 230])
  >>> np.einsum('...j,j', a, b)
  array([ 30,  80, 130, 180, 230])
  ```

  브로드캐스팅과 스칼라 곱셈:

  ```python
  >>> np.einsum('..., ...', 3, c)
  array([[ 0,  3,  6],
         [ 9, 12, 15]])
  >>> np.einsum(',ij', 3, c)
  array([[ 0,  3,  6],
         [ 9, 12, 15]])
  >>> np.einsum(3, [Ellipsis], c, [Ellipsis])
  array([[ 0,  3,  6],
         [ 9, 12, 15]])
  >>> np.multiply(3, c)
  array([[ 0,  3,  6],
         [ 9, 12, 15]])
  ```

  벡터의 외적(outer product):

  ```python
  >>> np.einsum('i,j', np.arange(2)+1, b)
  array([[0, 1, 2, 3, 4],
         [0, 2, 4, 6, 8]])
  >>> np.einsum(np.arange(2)+1, [0], b, [1])
  array([[0, 1, 2, 3, 4],
         [0, 2, 4, 6, 8]])
  >>> np.outer(np.arange(2)+1, b)
  array([[0, 1, 2, 3, 4],
         [0, 2, 4, 6, 8]])
  ```

  텐서 축약:

  ```python
  >>> a = np.arange(60.).reshape(3,4,5)
  >>> b = np.arange(24.).reshape(4,3,2)
  >>> np.einsum('ijk,jil->kl', a, b)
  array([[4400., 4730.],
         [4532., 4874.],
         [4664., 5018.],
         [4796., 5162.],
         [4928., 5306.]])
  >>> np.einsum(a, [0,1,2], b, [1,0,3], [2,3])
  array([[4400., 4730.],
         [4532., 4874.],
         [4664., 5018.],
         [4796., 5162.],
         [4928., 5306.]])
  >>> np.tensordot(a,b, axes=([1,0],[0,1]))
  array([[4400., 4730.],
         [4532., 4874.],
         [4664., 5018.],
         [4796., 5162.],
         [4928., 5306.]])
  ```

  쓰기 가능한 반환 배열(버전 1.10.0부터):

  ```python
  >>> a = np.zeros((3, 3))
  >>> np.einsum('ii->i', a)[:] = 1
  >>> a
  array([[1., 0., 0.],
         [0., 1., 0.],
         [0., 0., 1.]])
  ```

  줄임표 사용 예:

  ```python
  >>> a = np.arange(6).reshape((3,2))
  >>> b = np.arange(12).reshape((4,3))
  >>> np.einsum('ki,jk->ij', a, b)
  array([[10, 28, 46, 64],
         [13, 40, 67, 94]])
  >>> np.einsum('ki,...k->i...', a, b)
  array([[10, 28, 46, 64],
         [13, 40, 67, 94]])
  >>> np.einsum('k...,jk', a, b)
  array([[10, 28, 46, 64],
         [13, 40, 67, 94]])
  ```

  연쇄 배열 연산입니다. 더 복잡한 축약에서는 ‘greedy’ 경로를 반복해서 계산하거나, [`einsum_path`](https://numpy.org/doc/2.5/reference/generated/numpy.einsum_path.html#numpy.einsum_path "(numpyref에서)")를 삽입하여 ‘optimal’ 경로를 미리 계산하고 반복해서 적용함으로써 속도를 높일 수 있습니다(버전 1.12.0부터). 성능 개선은 배열이 클수록 특히 두드러질 수 있습니다.

  ```python
  >>> a = np.ones(64).reshape(2,4,8)
  ```

  기본 [`einsum`](#numpy.einsum "numpy.einsum"): 약 1520ms (3.1GHz Intel i5에서 벤치마크.)

  ```python
  >>> for iteration in range(500):
  ...     _ = np.einsum('ijk,ilm,njm,nlk,abc->',a,a,a,a,a)
  ```

  최적이 아닌 [`einsum`](#numpy.einsum "numpy.einsum")(경로를 반복해서 계산하는 시간 때문): 약 330ms

  ```python
  >>> for iteration in range(500):
  ...     _ = np.einsum('ijk,ilm,njm,nlk,abc->',a,a,a,a,a,
  ...         optimize='optimal')
  ```

  탐욕적 [`einsum`](#numpy.einsum "numpy.einsum")(더 빠른 최적 경로 근사): 약 160ms

  ```python
  >>> for iteration in range(500):
  ...     _ = np.einsum('ijk,ilm,njm,nlk,abc->',a,a,a,a,a, optimize='greedy')
  ```

  최적 [`einsum`](#numpy.einsum "numpy.einsum")(일부 사용 사례에서 가장 좋은 사용 패턴): 약 110ms

  ```python
  >>> path = np.einsum_path('ijk,ilm,njm,nlk,abc->',a,a,a,a,a,
  ...     optimize='optimal')[0]
  >>> for iteration in range(500):
  ...     _ = np.einsum('ijk,ilm,njm,nlk,abc->',a,a,a,a,a, optimize=path)
  ```
