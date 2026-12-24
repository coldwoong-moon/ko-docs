<!-- 원문: https://numpy.org/doc/stable/reference/random/c-api.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# random의 C API

아래의 다양한 분포에는 Cython이나 CFFI 같은 C 래퍼 라이브러리를 통해 접근할 수 있습니다. 모든 함수는 첫 번째 인수로 [`bitgen_t`](#c.bitgen_t "bitgen_t")를 받습니다. Cython이나 C에서 이 함수들에 접근하려면 NumPy 배포판에 포함된 `npyrandom` 정적 라이브러리와 링크해야 하며, 이 라이브러리는 `numpy/random/lib`에 있습니다. `npymath`와도 *함께* 링크해야 한다는 점에 유의하세요. [확장에서 핵심 수학 라이브러리 링크하기](../c-api/coremath.md#linking-npymath)를 참고하세요.

**type bitgen_t**
  [`bitgen_t`](#c.bitgen_t "bitgen_t")는 BitGenerator의 현재 상태와, 상태를 전진시키면서 표준 C 타입을 반환하는 함수에 대한 포인터를 담고 있습니다.

  ```c
  struct bitgen:
      void *state
      npy_uint64 (*next_uint64)(void *st) nogil
      uint32_t (*next_uint32)(void *st) nogil
      double (*next_double)(void *st) nogil
      npy_uint64 (*next_raw)(void *st) nogil

  ctypedef bitgen bitgen_t
  ```

이 함수들을 사용하는 예제는 [확장](extending.md)을 참고하세요.

함수 이름은 다음 규칙을 따릅니다.

- “standard”는 모든 매개변수의 기준값을 가리킵니다. 예를 들어 “standard_uniform”은 `0.0`부터 `1.0`까지 구간의 균등 분포를 뜻합니다
- “fill” 함수는 제공된 `out`을 `cnt`개의 값으로 채웁니다.
- 이름에 “standard”가 없는 함수는 분포를 기술하는 추가 매개변수가 필요합니다.
- 이름에 `inv`가 있는 함수는 훨씬 빠른 지구라트(ziggurat) 조회 알고리즘 대신 더 느린 역함수 방법에 기반합니다. 지구라트를 쓰지 않는 변형은 특수한 경우와 레거시 호환성을 위해 사용됩니다.

**double random_standard_uniform([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state)**

**void random_standard_uniform_fill([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_intp](../c-api/dtype.md#c.npy_intp "npy_intp") cnt, double *out)**

**double random_standard_exponential([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state)**

**void random_standard_exponential_fill([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_intp](../c-api/dtype.md#c.npy_intp "npy_intp") cnt, double *out)**

**void random_standard_exponential_inv_fill([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_intp](../c-api/dtype.md#c.npy_intp "npy_intp") cnt, double *out)**

**double random_standard_normal([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state)**

**void random_standard_normal_fill([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_intp](../c-api/dtype.md#c.npy_intp "npy_intp") count, double *out)**

**void random_standard_normal_fill_f([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_intp](../c-api/dtype.md#c.npy_intp "npy_intp") count, float *out)**

**double random_standard_gamma([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double shape)**

**float random_standard_uniform_f([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state)**

**void random_standard_uniform_fill_f([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_intp](../c-api/dtype.md#c.npy_intp "npy_intp") cnt, float *out)**

**float random_standard_exponential_f([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state)**

**void random_standard_exponential_fill_f([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_intp](../c-api/dtype.md#c.npy_intp "npy_intp") cnt, float *out)**

**void random_standard_exponential_inv_fill_f([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_intp](../c-api/dtype.md#c.npy_intp "npy_intp") cnt, float *out)**

**float random_standard_normal_f([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state)**

**float random_standard_gamma_f([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, float shape)**

**double random_normal([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double loc, double scale)**

**double random_gamma([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double shape, double scale)**

**float random_gamma_f([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, float shape, float scale)**

**double random_exponential([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double scale)**

**double random_uniform([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double lower, double range)**

**double random_beta([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double a, double b)**

**double random_chisquare([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double df)**

**double random_f([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double dfnum, double dfden)**

**double random_standard_cauchy([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state)**

**double random_pareto([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double a)**

**double random_weibull([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double a)**

**double random_power([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double a)**

**double random_laplace([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double loc, double scale)**

**double random_gumbel([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double loc, double scale)**

**double random_logistic([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double loc, double scale)**

**double random_lognormal([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double mean, double sigma)**

**double random_rayleigh([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double mode)**

**double random_standard_t([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double df)**

**double random_noncentral_chisquare([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double df, double nonc)**

**double random_noncentral_f([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double dfnum, double dfden, double nonc)**

**double random_wald([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double mean, double scale)**

**double random_vonmises([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double mu, double kappa)**

**double random_triangular([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double left, double mode, double right)**

**[npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") random_poisson([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double lam)**

**[npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") random_negative_binomial([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double n, double p)**

**type binomial_t**
  ```c
  typedef struct s_binomial_t {
    int has_binomial; /* !=0: following parameters initialized for binomial */
    double psave;
    RAND_INT_TYPE nsave;
    double r;
    double q;
    double fm;
    RAND_INT_TYPE m;
    double p1;
    double xm;
    double xl;
    double xr;
    double c;
    double laml;
    double lamr;
    double p2;
    double p3;
    double p4;
  } binomial_t;
  ```

**[npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") random_binomial([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double p, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") n, [binomial_t](#c.binomial_t "binomial_t") *binomial)**

**[npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") random_logseries([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double p)**

**[npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") random_geometric_search([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double p)**

**[npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") random_geometric_inversion([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double p)**

**[npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") random_geometric([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double p)**

**[npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") random_zipf([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, double a)**

**[npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") random_hypergeometric([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") good, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") bad, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") sample)**

**[npy_uint64](../c-api/dtype.md#c.npy_uint64 "npy_uint64") random_interval([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_uint64](../c-api/dtype.md#c.npy_uint64 "npy_uint64") max)**

**void random_multinomial([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") n, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") *mnix, double *pix, [npy_intp](../c-api/dtype.md#c.npy_intp "npy_intp") d, [binomial_t](#c.binomial_t "binomial_t") *binomial)**

**int random_multivariate_hypergeometric_count([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") total, size_t num_colors, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") *colors, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") nsample, size_t num_variates, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") *variates)**

**void random_multivariate_hypergeometric_marginals([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") total, size_t num_colors, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") *colors, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") nsample, size_t num_variates, [npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") *variates)**

정수 하나를 생성합니다

**[npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") random_positive_int64([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state)**

**[npy_int32](../c-api/dtype.md#c.npy_int32 "npy_int32") random_positive_int32([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state)**

**[npy_int64](../c-api/dtype.md#c.npy_int64 "npy_int64") random_positive_int([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state)**

**[npy_uint64](../c-api/dtype.md#c.npy_uint64 "npy_uint64") random_uint([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state)**

닫힌 구간 [off, off + rng]에서 무작위 uint64 숫자를 생성합니다.

**[npy_uint64](../c-api/dtype.md#c.npy_uint64 "npy_uint64") random_bounded_uint64([bitgen_t](#c.bitgen_t "bitgen_t") *bitgen_state, [npy_uint64](../c-api/dtype.md#c.npy_uint64 "npy_uint64") off, [npy_uint64](../c-api/dtype.md#c.npy_uint64 "npy_uint64") rng, [npy_uint64](../c-api/dtype.md#c.npy_uint64 "npy_uint64") mask, bool use_masked)**
