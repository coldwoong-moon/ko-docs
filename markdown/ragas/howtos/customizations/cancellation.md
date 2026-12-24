<!-- 원문: https://docs.ragas.io/en/stable/howtos/customizations/cancellation/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 오래 걸리는 작업 취소하기

큰 데이터셋이나 복잡한 평가를 다룰 때 일부 Ragas 작업은 완료하는 데 상당한 시간이 걸릴 수 있습니다. 취소 기능을 사용하면 필요할 때 이런 오래 걸리는 작업을 매끄럽게 종료할 수 있으며, 이는 운영 환경에서 특히 중요합니다.

## 개요

Ragas는 다음에 대한 취소를 지원합니다.

- **`evaluate()`** - 지표를 사용한 데이터셋 평가
- **`generate_with_langchain_docs()`** - 문서에서 테스트셋 생성

취소 메커니즘은 스레드 안전하며, 가능한 경우 부분 결과와 함께 매끄럽게 종료할 수 있게 해 줍니다.

## 기본 사용법

### 취소 가능한 평가

평가를 직접 실행하는 대신 취소를 허용하는 실행기를 얻을 수 있습니다.

```py
from ragas import evaluate
from ragas.dataset_schema import EvaluationDataset

# Your dataset and metrics
dataset = EvaluationDataset(...)
metrics = [...]

# Get executor instead of running evaluation immediately
executor = evaluate(
    dataset=dataset,
    metrics=metrics,
    return_executor=True,  # Key parameter
)

# Now you can:
# - Cancel: executor.cancel()
# - Check status: executor.is_cancelled()
# - Get results: executor.results()  # This blocks until completion
```

### 취소 가능한 테스트셋 생성

테스트셋 생성도 비슷한 방식입니다.

```py
from ragas.testset.synthesizers.generate import TestsetGenerator

generator = TestsetGenerator(...)

# Get executor for cancellable generation
executor = generator.generate_with_langchain_docs(
    documents=documents,
    testset_size=100,
    return_executor=True,  # Allow access to Executor to cancel
)

# Use the same cancellation interface
executor.cancel()
```

## 운영 환경 패턴

### 1. 타임아웃 패턴

시간 제한을 초과하는 작업을 자동으로 취소합니다.

```py
import threading
import time


def evaluate_with_timeout(dataset, metrics, timeout_seconds=300):
    """Run evaluation with automatic timeout."""
    # Get cancellable executor
    executor = evaluate(dataset=dataset, metrics=metrics, return_executor=True)

    results = None
    exception = None

    def run_evaluation():
        nonlocal results, exception
        try:
            results = executor.results()
        except Exception as e:
            exception = e

    # Start evaluation in background thread
    thread = threading.Thread(target=run_evaluation)
    thread.start()

    # Wait for completion or timeout
    thread.join(timeout=timeout_seconds)

    if thread.is_alive():
        print(f"Evaluation exceeded {timeout_seconds}s timeout, cancelling...")
        executor.cancel()
        thread.join(timeout=10)  # Custom timeout as per need
        return None, "timeout"

    return results, exception


# Usage
results, error = evaluate_with_timeout(dataset, metrics, timeout_seconds=600)
if error == "timeout":
    print("Evaluation was cancelled due to timeout")
else:
    print(f"Evaluation completed: {results}")
```

### 2. 시그널 핸들러 패턴(Ctrl+C)

사용자가 키보드 인터럽트로 취소할 수 있게 합니다.

```py
import signal
import sys


def setup_cancellation_handler():
    """Set up graceful cancellation on Ctrl+C."""
    executor = None

    def signal_handler(signum, frame):
        if executor and not executor.is_cancelled():
            print("\nReceived interrupt signal, cancelling evaluation...")
            executor.cancel()
            print("Cancellation requested. Waiting for graceful shutdown...")
        sys.exit(0)

    # Register signal handler
    signal.signal(signal.SIGINT, signal_handler)

    return lambda exec: setattr(signal_handler, "executor", exec)


# Usage
set_executor = setup_cancellation_handler()

executor = evaluate(dataset=dataset, metrics=metrics, return_executor=True)
set_executor(executor)

print("Running evaluation... Press Ctrl+C to cancel gracefully")
try:
    results = executor.results()
    print("Evaluation completed successfully")
except KeyboardInterrupt:
    print("Evaluation was cancelled")
```

### 3. 웹 애플리케이션 패턴

웹 애플리케이션에서는 요청이 중단되면 작업을 취소합니다.

```py
from flask import Flask, request
import threading
import uuid

app = Flask(__name__)
active_evaluations = {}


@app.route("/evaluate", methods=["POST"])
def start_evaluation():
    # Create unique evaluation ID
    eval_id = str(uuid.uuid4())

    # Get dataset and metrics from request
    dataset = get_dataset_from_request(request)
    metrics = get_metrics_from_request(request)

    # Start cancellable evaluation
    executor = evaluate(dataset=dataset, metrics=metrics, return_executor=True)
    active_evaluations[eval_id] = executor

    # Start evaluation in background
    def run_eval():
        try:
            results = executor.results()
            # Store results somewhere
            store_results(eval_id, results)
        except Exception as e:
            store_error(eval_id, str(e))
        finally:
            active_evaluations.pop(eval_id, None)

    threading.Thread(target=run_eval).start()

    return {"evaluation_id": eval_id, "status": "started"}


@app.route("/evaluate/<eval_id>/cancel", methods=["POST"])
def cancel_evaluation(eval_id):
    executor = active_evaluations.get(eval_id)
    if executor:
        executor.cancel()
        return {"status": "cancelled"}
    return {"error": "Evaluation not found"}, 404
```

## 고급 사용법

### 취소 상태 확인하기

```py
executor = evaluate(dataset=dataset, metrics=metrics, return_executor=True)


# Start in background
def monitor_evaluation():
    while not executor.is_cancelled():
        print("Evaluation still running...")
        time.sleep(5)
    print("Evaluation was cancelled")


threading.Thread(target=monitor_evaluation).start()

# Cancel after some condition
if some_condition():
    executor.cancel()
```

### 부분 결과

실행 중에 취소가 발생하면 부분 결과를 얻을 수 있습니다.

```py
executor = evaluate(dataset=dataset, metrics=metrics, return_executor=True)

try:
    results = executor.results()
    print(f"Completed {len(results)} evaluations")
except Exception as e:
    if executor.is_cancelled():
        print("Evaluation was cancelled - may have partial results")
    else:
        print(f"Evaluation failed: {e}")
```

### 사용자 지정 취소 로직

```py
class EvaluationManager:
    def __init__(self):
        self.executors = []

    def start_evaluation(self, dataset, metrics):
        executor = evaluate(dataset=dataset, metrics=metrics, return_executor=True)
        self.executors.append(executor)
        return executor

    def cancel_all(self):
        """Cancel all running evaluations."""
        for executor in self.executors:
            if not executor.is_cancelled():
                executor.cancel()
        print(f"Cancelled {len(self.executors)} evaluations")

    def cleanup_completed(self):
        """Remove completed executors."""
        self.executors = [ex for ex in self.executors if not ex.is_cancelled()]


# Usage
manager = EvaluationManager()

# Start multiple evaluations
exec1 = manager.start_evaluation(dataset1, metrics)
exec2 = manager.start_evaluation(dataset2, metrics)

# Cancel all if needed
manager.cancel_all()
```

## 모범 사례

### 1. 운영 환경에서는 항상 타임아웃 사용하기
```py
# Good: Always set reasonable timeouts
results, error = evaluate_with_timeout(
    dataset, metrics, timeout_seconds=1800
)  # 30 minutes

# Avoid: Indefinite blocking
results = executor.results()  # Could block forever
```

### 2. 취소를 매끄럽게 처리하기
```py
try:
    results = executor.results()
    process_results(results)
except Exception as e:
    if executor.is_cancelled():
        log_cancellation()
        cleanup_partial_work()
    else:
        log_error(e)
        handle_failure()
```

### 3. 사용자에게 피드백 제공하기
```py
def run_with_progress_and_cancellation(executor):
    print("Starting evaluation... Press Ctrl+C to cancel")
    
    # Monitor progress in background
    def show_progress():
        while not executor.is_cancelled():
            # Show some progress indication
            print(".", end="", flush=True)
            time.sleep(1)
    
    progress_thread = threading.Thread(target=show_progress)
    progress_thread.daemon = True
    progress_thread.start()
    
    try:
        return executor.results()
    except KeyboardInterrupt:
        print("\nCancelling...")
        executor.cancel()
        return None
```

### 4. 리소스 정리하기
```py
def managed_evaluation(dataset, metrics):
    executor = None
    try:
        executor = evaluate(dataset=dataset, metrics=metrics, return_executor=True)
        return executor.results()
    except Exception as e:
        if executor:
            executor.cancel()
        raise
    finally:
        # Clean up any temporary resources
        cleanup_temp_files()
```

## 제한 사항

- **비동기 작업**: 취소는 개별 LLM 호출 안이 아니라 작업 수준에서 동작합니다
- **부분 상태**: 취소된 작업은 부분 결과나 임시 파일을 남길 수 있습니다
- **타이밍**: 취소는 협력적으로 이루어집니다. 작업이 취소 여부를 주기적으로 확인해야 합니다
- **의존성**: 일부 외부 서비스는 취소를 즉시 따르지 않을 수 있습니다

## 문제 해결

### 취소가 동작하지 않음
```py
# Check if cancellation is set
if executor.is_cancelled():
    print("Cancellation was requested")
else:
    print("Cancellation not requested yet")

# Ensure you're calling cancel()
executor.cancel()
assert executor.is_cancelled()
```

### 취소 후에도 작업이 계속 실행됨
```py
# Give time for graceful shutdown
executor.cancel()
time.sleep(2)  # Allow tasks to detect cancellation

# Force cleanup if needed
import asyncio

try:
    loop = asyncio.get_running_loop()
    for task in asyncio.all_tasks(loop):
        task.cancel()
except RuntimeError:
    pass  # No event loop running
```

취소 기능은 오래 걸리는 Ragas 작업을 견고하게 제어할 수 있게 해 주어, 적절한 리소스 관리와 사용자 경험을 갖춘 운영 환경 배포를 가능하게 합니다.
