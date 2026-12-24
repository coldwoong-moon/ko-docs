<!-- 원문: https://scikit-learn.org/stable/developers/developing_callbacks.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 콜백 개발하기

## 콜백 클래스

scikit-learn 추정기와 호환되려면 [콜백](../glossary.md#term-callbacks)은 [`FitCallback`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback "(sklref에서)") 클래스를 상속해야 합니다.

이 클래스가 제공하는 다음 네 메서드를 콜백 [훅](../glossary.md#term-hooks)이라고 합니다. 이들은 콜백이 등록된 추정기의 학습 과정 중 특정 단계에서 호출됩니다. 콜백 클래스는 필요한 훅을 재정의해야 합니다.

- [`setup`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback.setup "(sklref에서)")과 [`teardown`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback.teardown "(sklref에서)")

  이 훅은 각각 `fit`의 시작과 끝에서 한 번씩만 호출됩니다. 예를 들어 리소스를 할당하고 해제하는 것처럼 콜백을 설정하고 정리하는 일을 맡습니다.
- [`on_fit_task_begin`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback.on_fit_task_begin "(sklref에서)")과 [`on_fit_task_end`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback.on_fit_task_end "(sklref에서)")

  이 훅은 `fit` 중에 각 [작업](callback_support.md#callback-task-definition)의 시작과 끝에서 호출됩니다.

  콜백을 구체적으로 구현할 때는 훅이 실제로 사용하는 선택적 키워드 전용 인수만 훅 시그니처에 명시적으로 선언해야 합니다. 시그니처에 인수가 있으면 훅이 그 인수를 요구한다는 신호가 되며, 이를 통해 콜백 프레임워크는 등록된 어떤 콜백도 사용하지 않는 값을 계산하지 않을 수 있습니다.

  경고

  이 인수는 **키워드 전용** 으로 정의해야 합니다. 키워드 인수가 키워드 전용이 아니면 그 값이 훅에 제공되지 않습니다.

  요청하더라도 추정기가 해당 작업에서 값을 만들어 낼 수 있는지에 따라 선택적 인수가 제공될 수도 있고 제공되지 않을 수도 있습니다. 따라서 훅을 구현할 때는 각 인수의 값을 항상 받는다고 기대하지 말고 그에 맞게 동작을 조정해야 합니다.

  `fit` 중단하기

  [`on_fit_task_end`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback.on_fit_task_end "(sklref에서)") 훅은 불리언을 반환하며, 이 값이 `True`이면 추정기에 이 작업에서 `fit` 과정을 멈추도록 요청합니다. 중단 가능하도록 의도되지 않은 추정기는 이 요청을 무시하고 다음 작업을 계속합니다.

모든 훅은 콜백을 호출하는 추정기 인스턴스와 [`CallbackContext`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackContext.html#sklearn.callback.CallbackContext "(sklref에서)") 객체를 필수 인수로 받습니다. 이 객체는 처리 중인 작업을 고유하게 식별할 수 있는 컨텍스트 정보를 공개 어트리뷰트로 담고 있습니다. 자세한 내용은 [`CallbackContext`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackContext.html#sklearn.callback.CallbackContext "(sklref에서)")를 참고하세요.

`estimator` 인수

훅이 필수 인수로 받는 추정기 인스턴스는 `fit` 중에 훅을 호출할 때의 상태 그대로입니다. 따라서 ([`teardown`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback.teardown "(sklref에서)") 훅을 제외하면) 완전히 학습된 상태라고 기대할 수 없습니다. 콜백은 이 인스턴스에 의존해 [predict](../glossary.md#term-predict), [transform](../glossary.md#term-transform) 등을 하지 말고, 사용할 수 있을 때 `fitted_estimator`를 사용해야 합니다.

## 메타데이터 요청하기

추정기가 만들어 내는 값(`X`, `y`, `fitted_estimator` 등)에 더해, 콜백은 라우팅된 메타데이터(예: `sample_weight`)를 받을 수 있습니다. 요청할 수 있으려면 매개변수를 훅의 키워드 전용 매개변수로 선언해야 합니다. 라우팅된 메타데이터는 [메타데이터 라우팅](../metadata_routing.md#metadata-routing)이 활성화되어 있고 콜백이 그 훅에 대해 메타데이터를 요청했을 때만 훅에 도달합니다. `sample_weight`, `X_val`, `y_val`, `sample_weight_val`처럼 흔히 쓰는 메타데이터는 콜백이 자동으로 요청하게 되어 있습니다. [자동으로 요청되는 메타데이터](../metadata_routing.md#metadata-routing-auto-request-user)를 참고하세요. 예를 들어 다음 예제에서는 `on_fit_task_end` 훅에 대해 `sample_weight` 메타데이터가 자동으로 요청됩니다.

```python
from sklearn.callback import FitCallback

class MyCallback(FitCallback):

    def on_fit_task_end(self, estimator, context, *, sample_weight=None):
        ...

    def get_metadata_routing(self):
        requests = super().get_metadata_routing()
        requests.on_fit_task_end.add_auto_request("sample_weight")
        return requests
```

메타데이터를 수동으로 요청하기

자동 요청이 비활성화되어 있거나 메타데이터를 다른 이름으로 요청해야 할 때는 `set_on_fit_task_begin_request` 또는 `set_on_fit_task_end_request` 메서드로 수동 요청을 할 수 있습니다. 예를 들면 다음과 같습니다.

```python
from sklearn.callback import FitCallback

class MyCallback(FitCallback):

    def on_fit_task_end(self, estimator, context, *, sample_weight=None):
        ...

callback = MyCallback().set_on_fit_task_end_request(sample_weight=True)
```

`True`는 매개변수를 그 이름 그대로 요청합니다. 문자열은 `fit` 인수를 다른 이름으로 요청합니다. 예: `set_on_fit_task_end_request(sample_weight="sw_val")`.

메타데이터 라우팅이 비활성화된 동안 `sample_weight` 전달하기

메타데이터 라우팅이 항상 활성화되기 전까지는 라우팅이 비활성화된 동안에도 `sample_weight`를 전달할 수 있습니다. `_accept_sample_weight`를 재정의하고, `sample_weight`를 받아야 하는 각 훅에 대해 `True`를 반환하세요. 예를 들어 라우팅이 비활성화된 동안 `on_fit_task_end` 훅에 대해서만 `sample_weight`를 받는 콜백을 만들려면 `_accept_sample_weight` 메서드는 다음과 같아야 합니다.

```python
class MyCallback(FitCallback):

    def _accept_sample_weight(self, hook_name):
        """Whether the callback accepts sample_weight for a given hook."""
        if hook_name == "on_fit_task_end":
            return True
        return False
```

## 자동 전파 콜백

[자동 전파](../glossary.md#term-auto-propagated) 콜백, 즉 메타 추정기에서 하위 추정기로 전파되어야 하는 콜백은 [`FitCallback`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback "(sklref에서)") 클래스에 더해 [`AutoPropagatedCallbackMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.AutoPropagatedCallbackMixin.html#sklearn.callback.AutoPropagatedCallbackMixin "(sklref에서)") 클래스도 상속해야 합니다. 또한 전파의 최대 깊이를 나타내는 `max_propagation_depth` 프로퍼티를 설정해야 합니다. 예를 들면 다음과 같습니다.

```python
class MyAutopropagatedCallback(AutoPropagatedCallbackMixin, FitCallback):
    def __init__(self, max_propagation_depth=2):
        self.max_propagation_depth = max_propagation_depth

    def on_fit_task_begin(self, estimator, context, *, X=None, y=None):
        ...

    def on_fit_task_end(self, estimator, context, *, X=None, y=None):
        ...
```

등록된 추정기의 작업에서만 호출되는 일반 콜백과 달리, 자동 전파 콜백은 최대 전파 깊이까지 추정기 조합에 있는 모든 추정기의 작업에서 호출됩니다. 0으로 설정하면 콜백이 하위 추정기로 전파되지 않고 최상위 추정기의 작업에서만 호출됩니다. `None`으로 설정하면 콜백이 모든 중첩 수준의 하위 추정기로 전파됩니다.

자동 전파 콜백은 최상위 추정기에 등록해야 합니다. 최상위 추정기가 콜백을 지원하지 않으면 하위 추정기에 등록할 수 있으며, 모든 기능을 발휘하지는 못할 수 있지만 동작할 것으로 기대됩니다.

참고

자동 전파 콜백의 [`setup`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback.setup "(sklref에서)")과 [`teardown`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback.teardown "(sklref에서)") 훅도 최상위 추정기의 `fit` 메서드 시작과 끝에서 한 번씩만 호출됩니다. 하위 추정기에 대해서는 호출되지 않습니다.

## 콜백 공유 상태

콜백이 등록된 추정기는 메타 추정기 안에서 여러 번 복제되고 학습될 수 있으므로, 콜백은 같은 콜백 인스턴스가 여러 추정기에 등록된 것처럼 동작해야 합니다. 따라서 `setup` / `teardown`은 콜백의 상태를 초기화하면 안 되며, `on_fit_task_begin` / `on_fit_task_end`는 모든 학습에 걸쳐 데이터를 누적해야 합니다. 실제로 `setup` / `teardown`에서 상태를 초기화하면 이전 학습이나 동시에 진행되는 학습에서 수집한 정보가 사라집니다.

## 최소 예제

다음은 호출될 때마다 메시지를 출력하는 간단한 사용자 정의 콜백의 구현 예제입니다.

```python
from sklearn.callback import FitCallback

class MyCallback(FitCallback):

    def setup(self, estimator, context):
        print(f"Setup hook is being called in the {context.task_name} task.")

    def teardown(self, estimator, context):
        print(f"Teardown hook is being called in the {context.task_name} task.")

    def on_fit_task_begin(self, estimator, context, *, X=None):
        msg = f"{context.task_name} task is starting."
        if X is not None:
            msg += f" With training data of shape {X.shape}."
        print(msg)

    def on_fit_task_end(
        self, estimator, context, *, X=None, y=None, fitted_estimator=None
    ):
        msg = f"{context.task_name} task is ending."
        if y is not None and X is not None and fitted_estimator is not None:
            mean_squared_error = ((y - fitted_estimator.predict(X))**2).mean()
            msg += f" With a mean squared error of {mean_squared_error}."
        print(msg)
```
