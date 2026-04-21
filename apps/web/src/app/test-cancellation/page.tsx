"use client"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useSafeFetch, useAutoCancelOnNavigation } from '@/hooks/use-safe-fetch'
import { requestUtils } from '@/lib/request-cancellation'
import { Loader2, Zap, AlertCircle, CheckCircle } from 'lucide-react'

export default function RequestCancellationTest() {
  const [testResults, setTestResults] = useState<string[]>([])
  const [isRunning, setIsRunning] = useState(false)
  
  useAutoCancelOnNavigation('test-page')
  const { safeFetch, safeStreamFetch } = useSafeFetch('test-page')

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`])
  }

  const testBasicCancellation = async () => {
    addResult('🧪 Testing basic request cancellation...')
    
    try {
      const controller = new AbortController()
      
      // Start a long request
      const requestPromise = safeFetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'test', framework: 'html' }),
        operationId: 'test-basic',
        timeout: 30000
      })
      
      // Cancel after 1 second
      setTimeout(() => {
        controller.abort()
        requestUtils.cancelByPattern('test-basic')
      }, 1000)
      
      await requestPromise
      addResult('❌ Request should have been cancelled')
    } catch (error) {
      if (error instanceof Error && error.message.includes('cancelled')) {
        addResult('✅ Basic cancellation working correctly')
      } else {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        addResult(`❌ Unexpected error: ${errorMessage}`)
      }
    }
  }

  const testNavigationCancellation = async () => {
    addResult('🧪 Testing navigation-based cancellation...')
    
    try {
      // Start multiple requests
      const requests = [
        safeFetch('/api/designs', { method: 'GET', operationId: 'test-nav-1' }),
        safeFetch('/api/projects', { method: 'GET', operationId: 'test-nav-2' }),
        safeFetch('/api/ai/generate', { 
          method: 'POST', 
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'test navigation' }),
          operationId: 'test-nav-3' 
        })
      ]
      
      // Simulate navigation after 1 second
      setTimeout(() => {
        const cancelled = requestUtils.cancelAll()
        addResult(`🚫 Navigation simulation: ${cancelled} requests cancelled`)
      }, 1000)
      
      await Promise.allSettled(requests)
      addResult('✅ Navigation cancellation test completed')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      addResult(`❌ Navigation test error: ${errorMessage}`)
    }
  }

  const testStreamingCancellation = async () => {
    addResult('🧪 Testing streaming request cancellation...')
    
    try {
      let receivedChunks = 0
      
      await safeStreamFetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: 'Write a long story about cancellation',
          systemPrompt: 'Write a very long story that takes time to generate'
        }),
        operationId: 'test-stream',
        timeout: 60000,
        onChunk: (chunk) => {
          receivedChunks++
          if (receivedChunks === 3) {
            // Cancel after receiving 3 chunks
            requestUtils.cancelByPattern('test-stream')
            addResult('🚫 Stream cancelled after 3 chunks')
          }
        }
      })
      
      addResult('❌ Stream should have been cancelled')
    } catch (error) {
      if (error instanceof Error && error.message.includes('cancelled')) {
        addResult('✅ Streaming cancellation working correctly')
      } else {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        addResult(`❌ Stream error: ${errorMessage}`)
      }
    }
  }

  const testConcurrentRequests = async () => {
    addResult('🧪 Testing concurrent request management...')
    
    const startTime = Date.now()
    const requests = []
    
    // Start 10 concurrent requests
    for (let i = 0; i < 10; i++) {
      requests.push(
        safeFetch('/api/designs', { 
          operationId: `test-concurrent-${i}`,
          timeout: 5000 
        })
      )
    }
    
    // Cancel half of them
    setTimeout(() => {
      let cancelled = 0
      for (let i = 0; i < 5; i++) {
        if (requestUtils.cancelByPattern(`test-concurrent-${i}`)) {
          cancelled++
        }
      }
      addResult(`🚫 Cancelled ${cancelled} concurrent requests`)
    }, 500)
    
    try {
      await Promise.allSettled(requests)
      const duration = Date.now() - startTime
      addResult(`✅ Concurrent test completed in ${duration}ms`)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      addResult(`❌ Concurrent test error: ${errorMessage}`)
    }
  }

  const testMemoryCleanup = () => {
    addResult('🧪 Testing memory cleanup...')
    
    const initialCount = requestUtils.getActiveCount()
    addResult(`📊 Initial active requests: ${initialCount}`)
    
    // Create and cancel requests to test cleanup
    for (let i = 0; i < 5; i++) {
      safeFetch('/api/designs', { operationId: `test-memory-${i}` })
    }
    
    const afterCreateCount = requestUtils.getActiveCount()
    addResult(`📊 After creating requests: ${afterCreateCount}`)
    
    // Cancel all
    const cancelled = requestUtils.cancelAll()
    const afterCancelCount = requestUtils.getActiveCount()
    
    addResult(`🚫 Cancelled ${cancelled} requests`)
    addResult(`📊 After cancellation: ${afterCancelCount}`)
    
    if (afterCancelCount === 0) {
      addResult('✅ Memory cleanup working correctly')
    } else {
      addResult('❌ Memory cleanup failed - requests still active')
    }
  }

  const runAllTests = async () => {
    setIsRunning(true)
    setTestResults([])
    addResult('🚀 Starting request cancellation tests...')
    
    await testBasicCancellation()
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    await testNavigationCancellation()
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    await testStreamingCancellation()
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    await testConcurrentRequests()
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    testMemoryCleanup()
    
    addResult('✅ All tests completed!')
    setIsRunning(false)
  }

  const clearResults = () => {
    setTestResults([])
  }

  return (
    <div className="min-h-screen bg-[var(--dark)] text-[var(--text)] p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Zap className="w-8 h-8 text-[var(--gold)]" />
            Request Cancellation Test Suite
          </h1>
          <p className="text-[var(--text-muted)]">
            Test the world-class API cancellation system for DesignOS
          </p>
        </div>

        <div className="grid gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Loader2 className="w-5 h-5" />
                Test Controls
              </CardTitle>
              <CardDescription>
                Run comprehensive tests to verify request cancellation works correctly
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-4">
              <Button 
                onClick={runAllTests} 
                disabled={isRunning}
                className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Running Tests...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    Run All Tests
                  </>
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={clearResults}
                className="border-[var(--border)] text-[var(--text)]"
              >
                Clear Results
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Test Results
              </CardTitle>
              <CardDescription>
                Real-time test output and system status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-[var(--dark2)] border border-[var(--border)] rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm">
                {testResults.length === 0 ? (
                  <div className="text-[var(--text-muted)]">Click "Run All Tests" to start testing...</div>
                ) : (
                  testResults.map((result, index) => (
                    <div key={index} className="mb-1">
                      {result.includes('✅') && <CheckCircle className="inline w-4 h-4 text-green-500 mr-2" />}
                      {result.includes('❌') && <AlertCircle className="inline w-4 h-4 text-red-500 mr-2" />}
                      {result.includes('🧪') && <Loader2 className="inline w-4 h-4 text-blue-500 mr-2" />}
                      {result.includes('🚀') && <Zap className="inline w-4 h-4 text-[var(--gold)] mr-2" />}
                      {result.includes('🚫') && <AlertCircle className="inline w-4 h-4 text-orange-500 mr-2" />}
                      {result.includes('📊') && <Loader2 className="inline w-4 h-4 text-purple-500 mr-2" />}
                      {result}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>System Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-[var(--text-muted)]">Active Requests:</span>
                  <span className="ml-2 font-mono">{requestUtils.getActiveCount()}</span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Test Status:</span>
                  <span className="ml-2">
                    {isRunning ? (
                      <span className="text-orange-500">Running</span>
                    ) : (
                      <span className="text-green-500">Ready</span>
                    )}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

