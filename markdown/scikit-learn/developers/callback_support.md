<!-- 원문: https://scikit-learn.org/stable/developers/callback_support.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 추정기에 콜백 지원 구현하기

추정기에 [콜백](../glossary.md#term-callback) 지원을 추가하는 일은 결국 콜백을 등록할 수 있게 하고, [fit](../glossary.md#term-fit)을 [작업](../glossary.md#term-fit-task)의 트리로 표현하며, 각 작업의 시작과 끝에서 콜백을 호출하는 것입니다. 이를 위해 scikit-learn은 [`callback`](https://scikit-learn.org/stable/api/sklearn.callback.html#module-sklearn.callback "(sklref에서)") 모듈에서 다음 도우미를 제공합니다.

- [`CallbackSupportMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackSupportMixin.html#sklearn.callback.CallbackSupportMixin "(sklref에서)")은 콜백을 등록할 수 있게 하고, 학습이 시작될 때 콜백 처리를 초기화합니다.
- [`CallbackContext`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackContext.html#sklearn.callback.CallbackContext "(sklref에서)")는 작업을 나타내며 학습 중에 콜백을 관리하는 중심 객체입니다.
- [`with_callbacks`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.with_callbacks.html#sklearn.callback.with_callbacks "(sklref에서)")는 학습이 끝날 때 콜백이 올바르게 정리되도록 보장합니다.

## CallbackSupportMixin 클래스

콜백을 지원하려면 추정기가 [`CallbackSupportMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackSupportMixin.html#sklearn.callback.CallbackSupportMixin "(sklref에서)") 클래스를 상속해야 합니다. 이 클래스는 다음 메서드를 제공합니다.

- [`set_callbacks`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackSupportMixin.html#sklearn.callback.CallbackSupportMixin.set_callbacks "(sklref에서)")는 사용자가 추정기에 콜백을 등록할 때 호출하는 공개 메서드입니다.
- `_init_callback_context`는 `fit`의 전체 실행을 나타내는 작업에 해당하는 루트 [`CallbackContext`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackContext.html#sklearn.callback.CallbackContext "(sklref에서)")를 만들기 위해 학습이 시작될 때 호출해야 합니다. 이 메서드는 추정기에 등록된 콜백의 설정도 수행합니다.

  참고

  앞에 붙은 밑줄은 `_init_callback_context`가 내부용이며 최종 사용자의 자동 완성 제안에 나타나지 않아야 한다는 뜻이지만, 서드파티 추정기를 만드는 개발자가 사용할 수 있으며 공개 API 계약의 일부로 보아야 합니다.

## CallbackContext 클래스

[`CallbackContext`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackContext.html#sklearn.callback.CallbackContext "(sklref에서)") 객체는 학습 중 적절한 시점에 콜백을 호출하는 역할을 합니다. 각 작업을 컨텍스트 인스턴스 하나로 나타내면서 추정기의 여러 작업을 추적하고, 학습 메서드의 실행에 포함된 작업의 트리 구조를 포착합니다.

작업은 추정기가 정의하는 임의의 작업 단위입니다. 보통 작업은 추정기 학습 알고리즘의 반복에 해당합니다. 파이프라인의 단계나 교차 검증 폴드 등에 해당할 수도 있습니다. 작업은 하위 작업으로 나눌 수 있으므로 작업(따라서 콜백 컨텍스트)은 자연스러운 트리 구조를 가지며, 전체 학습 작업이 루트 작업입니다.

콜백 컨텍스트 객체는 `fit` 중에 이 트리 구조를 따라 동적으로 만들어지며, 각 컨텍스트는 부모 컨텍스트의 참조를 가집니다. 루트 컨텍스트는 `_init_callback_context` 메서드로 만들어야 합니다.

작업 / 컨텍스트 트리의 예

예를 들어 [`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")에는 중첩된 루프가 두 개 있습니다. 바깥쪽 루프는 `n_init` 매개변수가 제어하고, 안쪽 루프는 `max_iter` 매개변수가 제어합니다. 따라서 작업 트리는 다음과 같습니다:

```python
KMeans fit (root)
├── init 0
│   ├── iter 0
│   ├── iter 1
│   ├── ...
│   └── iter n
├── init 1
│   ├── iter 0
│   ├── ...
│   └── iter n
└── init 2
    ├── iter 0
    ├── ...
    └── iter n
```

여기서 가장 안쪽의 각 `iter j` 작업은 전체 데이터셋에 대한 레이블과 중심의 계산에 해당합니다. 따라서 KMeans 추정기에 등록한 콜백은 `fit` 작업, 바깥쪽의 각 `init i` 작업, 안쪽의 각 `iter j` 작업의 시작과 끝에서 호출됩니다.

성능과 추정기 간 일관성을 위해, scikit-learn 추정기의 가장 안쪽 작업, 즉 작업 트리의 리프는 전체 입력 데이터(증분 추정기의 경우 배치)에 대한 연산에 해당하는 것이 관례입니다.

추정기가 메타 추정기일 때 작업 리프는 보통 하위 추정기의 학습에 해당합니다. 따라서 이 리프와 하위 추정기의 루트 작업은 실제로 같은 작업을 나타냅니다. 이 경우 메타 추정기의 리프 작업과 하위 추정기의 루트 작업은 하나의 작업으로 병합됩니다. 메타 추정기와 하위 추정기의 작업 트리는 하나의 작업 트리로 결합됩니다. 예를 들어 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")의 작업 트리는 다음과 같습니다:

```python
Pipeline fit (root)
├── step 0 | StandardScaler fit
│   └── <insert StandardScaler task tree here>
└── step 1 | LogisticRegression fit
    └── <insert LogisticRegression task tree here>
```

학습 중에 컨텍스트 트리를 동적으로 만들고 콜백을 관리하기 위해 [`CallbackContext`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackContext.html#sklearn.callback.CallbackContext "(sklref에서)") 클래스는 다음 메서드를 제공합니다.

- [`subcontext`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackContext.html#sklearn.callback.CallbackContext.subcontext "(sklref에서)")

  이 메서드는 하위 작업의 컨텍스트를 만드는 데 사용해야 합니다. 콜백 컨텍스트는 직접 만들지 말고 반드시 이 메서드(루트 컨텍스트의 경우 `_init_callback_context`)를 통해 만들어야 합니다.
- [`call_on_fit_task_begin`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackContext.html#sklearn.callback.CallbackContext.call_on_fit_task_begin "(sklref에서)")과 [`call_on_fit_task_end`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackContext.html#sklearn.callback.CallbackContext.call_on_fit_task_end "(sklref에서)")

  ```python
  def call_on_fit_task_begin(
      self, *, estimator, X=None, y=None, metadata=None, reconstruction_attributes=None
  ) -> None: ...

  def call_on_fit_task_end(
      self, *, estimator, X=None, y=None, metadata=None, reconstruction_attributes=None
  ) -> bool: ...
  ```

  이 두 메서드는 각각 컨텍스트가 담당하는 작업의 시작과 끝에서 호출해야 합니다. 이름에서 알 수 있듯이 추정기에 등록된 콜백의 `on_fit_task_begin`과 `on_fit_task_end` 메서드를 호출합니다.

  등록된 콜백에 암묵적으로 전달되는 콜백 컨텍스트에 더해, `call_on_fit_task_begin/end`의 키워드 인수는 특정 작업에서 학습 과정의 상태에 관한 추가 정보를 전달하는 데 사용됩니다. 이 메서드를 호출할 때마다 모든 키워드 인수에 값을 제공할 필요는 없습니다. 추정기는 만들어 낼 수 있는 모든 값을 제공해야 합니다. 그러면 콜백은 해당 작업에 제공된 값에 따라 동작을 조정합니다.

  `reconstruction_attributes` 키워드 인수

  `call_on_fit_task_begin/end`가 호출될 때 해당 작업에서 추정기의 상태는 불완전할 가능성이 높으며, 따라서 [predict](../glossary.md#term-predict), [transform](../glossary.md#term-transform) 등을 할 수 없습니다. `reconstruction_attributes` 키워드 인수에는 마치 이 작업에서 학습이 멈춘 것처럼 추정기가 [predict](../glossary.md#term-predict), [transform](../glossary.md#term-transform) 등을 할 준비가 되도록 추정기에 설정해야 할 누락된 어트리뷰트를 담은 딕셔너리를 전달해야 합니다.

  콜백 컨텍스트는 이 작업에서의 추정기 상태를 복사하고, 재구성 어트리뷰트를 설정한 다음, 결과 추정기를 `fitted_estimator`로 콜백에 전달합니다.

  추정기를 준비된 상태로 만드는 데 추가 어트리뷰트가 필요하지 않다면 기본값을 그대로 두지 말고 빈 딕셔너리를 전달해야 합니다. 그렇지 않으면 콜백 컨텍스트가 `fitted_estimator`를 콜백에 전달하지 않습니다.

  키워드 인수의 지연 평가

  이들 각 키워드 인수에는 실제 값 대신 (인수가 없고 키워드 인수의 값을 반환하는) 콜러블을 제공할 수 있습니다. 이 경우 콜백이 그 키워드 인수를 요구하면 콜백 컨텍스트가 콜러블을 평가해 반환값을 콜백에 전달합니다. 이 메커니즘은 키워드 인수 값의 지연 평가를 가능하게 해, 어떤 콜백도 그 값을 요구하지 않을 때 비용이 많이 들 수 있는 계산을 피합니다.

  성능 저하를 막으려면 추정기는 계산 비용이 큰 값을 지연 방식으로 전달해야 합니다.

  `fit` 중단하기

  `call_on_fit_task_end` 메서드는 불리언을 반환하며, 이 값은 예를 들어 조기 종료를 구현하기 위해 현재 수준의 반복을 중단하는 데 사용할 수 있습니다. 이 작업이 끝날 때 `fit` 과정을 멈추라고 신호를 보낸 콜백이 하나라도 있으면 `True`를, 그렇지 않으면 `False`를 반환합니다.
- [`propagate_callback_context`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackContext.html#sklearn.callback.CallbackContext.propagate_callback_context "(sklref에서)").

  이 메서드를 사용하면 추정기 조합(예: `LogisticRegression`에 대한 `GridSearchCV`)에서 개별 추정기와 메타 추정기의 컨텍스트 트리를, 최상위 추정기의 학습을 루트로 하는 하나의 컨텍스트 트리로 결합할 수 있습니다.

  이 메서드는 메타 추정기에서, 하위 추정기를 학습하는 작업에 해당하는 컨텍스트에 대해 사용해야 합니다. 이 작업은 메타 추정기의 리프 작업인 동시에 하위 추정기의 루트 작업입니다. 따라서 두 작업에 해당하는 컨텍스트는 결합된 트리에서 하나의 컨텍스트로 병합됩니다.

  또한 [`propagate_callback_context`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackContext.html#sklearn.callback.CallbackContext.propagate_callback_context "(sklref에서)")는 메타 추정기의 [자동 전파](../glossary.md#term-auto-propagated) 콜백을 하위 추정기로 전파해 하위 추정기의 작업에서도 호출되도록 하는 컨텍스트 관리자입니다. 종료할 때는 전파된 콜백을 지워서, 학습된 하위 추정기가 로컬에 등록된 콜백을 더 이상 갖지 않게 합니다.

## with_callbacks 데코레이터

콜백 지원을 구현하는 서드파티 추정기는 `fit` 메서드에 [`with_callbacks`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.with_callbacks.html#sklearn.callback.with_callbacks "(sklref에서)") 데코레이터를 적용해야 합니다. 이 데코레이터는 `fit`이 끝난 뒤, 오류로 종료되더라도 콜백이 정리되도록 보장합니다.

scikit-learn의 내장 추정기에서는 `_fit_context` 데코레이터가 이미 콜백 정리를 처리하므로 [`with_callbacks`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.with_callbacks.html#sklearn.callback.with_callbacks "(sklref에서)")를 사용하면 안 됩니다.

## 최소 예제

다음은 사용자 정의 추정기에서 콜백 지원을 구현하는 일반적인 방법입니다.

```python
from sklearn.callback import CallbackSupportMixin, with_callbacks

class MyEstimator(CallbackSupportMixin):
    def __init__(self, max_iter):
        self.max_iter = max_iter

    @with_callbacks
    def fit(self, X, y):
        callback_ctx = self._init_callback_context(max_subtasks=self.max_iter)
        callback_ctx.call_on_fit_task_begin(estimator=self, X=X, y=y)

        for i in range(self.max_iter):
            subcontext = callback_ctx.subcontext(task_name="iteration")
            subcontext.call_on_fit_task_begin(estimator=self, X=X, y=y)

            # Do something

            if subcontext.call_on_fit_task_end(estimator=self, X=X, y=y):
                break

        callback_ctx.call_on_fit_task_end(estimator=self, X=X, y=y)

        return self
```

사용자 정의 추정기나 메타 추정기를 scikit-learn의 콜백 API와 호환되게 만드는 더 자세한 예제는 다음 예제를 참고하세요: [Supporting callbacks in third party estimators](https://scikit-learn.org/stable/auto_examples/callbacks/plot_callback_support.html#sphx-glr-auto-examples-callbacks-plot-callback-support-py "(sklref에서)").

## 테스트

scikit-learn 추정기에 콜백 지원을 추가하려면 공통 테스트가 해당 클래스에 대해 `check_callback_support` 검사를 실행하는지 확인해야 합니다.

이를 위해 `sklearn/tests/test_common.py`의 `NO_CALLBACK_SUPPORT` 집합에서 클래스 이름을 제거합니다.

그런 다음 `pytest` 명령으로 다음과 같이 테스트를 실행합니다.

```bash
pytest sklearn/tests/test_common.py -k "check_callback_support and ClassName"
```

scikit-learn 외부의 클래스에 콜백 지원을 추가하려면 [자신만의 추정기 만들기](develop.md#rolling-your-own-estimator)를 참고해 테스트 모음의 일부로 `check_callback_support`를 실행하는 방법을 알아보세요.
