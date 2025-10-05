'use client'

import type { Customer, User } from '@/payload-types'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

type AuthUser = User | Customer

type ResetPassword = (args: {
  password: string
  passwordConfirm: string
  token: string
}) => Promise<void>

type ForgotPassword = (args: { email: string }) => Promise<void>  

type Create = (args: { email: string; password: string; passwordConfirm: string }) => Promise<void>  

type Login = (args: { email: string; password: string; userType?: 'user' | 'customer' }) => Promise<AuthUser>  

type Logout = () => Promise<void>

type AuthContext = {
  create: Create
  forgotPassword: ForgotPassword
  login: Login
  logout: Logout
  resetPassword: ResetPassword
  setUser: (user: AuthUser | null) => void  
  status: 'loggedIn' | 'loggedOut' | undefined
  user?: AuthUser | null
}

const Context = createContext({} as AuthContext)

// Base URLs for different user types
const USERS_API_BASE = `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users`
const CUSTOMERS_API_BASE = `${process.env.NEXT_PUBLIC_SERVER_URL}/api/customers`

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>()

  // used to track the single event of logging in or logging out
  // useful for `useEffect` hooks that should only run once
  const [status, setStatus] = useState<'loggedIn' | 'loggedOut' | undefined>()
  const create = useCallback<Create>(async (args) => {
    try {
      const res = await fetch(`${CUSTOMERS_API_BASE}/create`, {
        body: JSON.stringify({
          email: args.email,
          password: args.password,
          passwordConfirm: args.passwordConfirm,
        }),
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'POST',
      })

      if (res.ok) {
        const { data, errors } = await res.json()
        if (errors) throw new Error(errors[0].message)
        setUser(data?.loginUser?.user)
        setStatus('loggedIn')
      } else {
        throw new Error('Invalid login')
      }
    } catch (_e) {
      throw new Error('An error occurred while attempting to login.')
    }
  }, [])

  const login = useCallback<Login>(async (args) => {
    const { email, password, userType = 'customer' } = args
    
    // Determine endpoint based on userType
    const baseUrl = userType === 'user' ? USERS_API_BASE : CUSTOMERS_API_BASE
    
    try {
      const res = await fetch(`${baseUrl}/login`, {
        body: JSON.stringify({
          email,
          password,
        }),
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'POST',
      })

      if (res.ok) {
        const { errors, user } = await res.json()
        if (errors) throw new Error(errors[0].message)
        setUser(user)
        setStatus('loggedIn')
        return user
      }

      throw new Error('Invalid login')
    } catch (_e) {
      throw new Error('An error occurred while attempting to login.')
    }
  }, [])

  const logout = useCallback<Logout>(async () => {
    try {
      // Try to logout from both endpoints
      const [usersRes, customersRes] = await Promise.allSettled([
        fetch(`${USERS_API_BASE}/logout`, {
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          method: 'POST',
        }),
        fetch(`${CUSTOMERS_API_BASE}/logout`, {
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          method: 'POST',
        }),
      ])

      // If at least one logout succeeded
      if (
        (usersRes.status === 'fulfilled' && usersRes.value.ok) ||
        (customersRes.status === 'fulfilled' && customersRes.value.ok)
      ) {
        setUser(null)
        setStatus('loggedOut')
      } else {
        throw new Error('An error occurred while attempting to logout.')
      }
    } catch (_e) {
      throw new Error('An error occurred while attempting to logout.')
    }
  }, [])

  useEffect(() => {
    const fetchMe = async () => {
      try {
        // Try to fetch from both user and customer endpoints
        const [usersRes, customersRes] = await Promise.allSettled([
          fetch(`${USERS_API_BASE}/me`, {
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            method: 'GET',
          }),
          fetch(`${CUSTOMERS_API_BASE}/me`, {
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            method: 'GET',
          }),
        ])

        // Check users endpoint first
        if (usersRes.status === 'fulfilled' && usersRes.value.ok) {
          const { user: meUser } = await usersRes.value.json()
          if (meUser) {
            setUser(meUser)
            setStatus('loggedIn')
            return
          }
        }

        // Check customers endpoint if users didn't work
        if (customersRes.status === 'fulfilled' && customersRes.value.ok) {
          const { user: meUser } = await customersRes.value.json()
          if (meUser) {
            setUser(meUser)
            setStatus('loggedIn')
            return
          }
        }

        // No valid user found
        setUser(null)
        setStatus(undefined)
      } catch (_e) {
        setUser(null)
        setStatus(undefined)
      }
    }

    void fetchMe()
  }, [])

  const forgotPassword = useCallback<ForgotPassword>(async (args) => {
    try {
      const res = await fetch(`${CUSTOMERS_API_BASE}/forgot-password`, {
        body: JSON.stringify({
          email: args.email,
        }),
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'POST',
      })

      if (res.ok) {
        const { data, errors } = await res.json()
        if (errors) throw new Error(errors[0].message)
        setUser(data?.loginUser?.user)
      } else {
        throw new Error('Invalid login')
      }
    } catch (_e) {
      throw new Error('An error occurred while attempting to login.')
    }
  }, [])

  const resetPassword = useCallback<ResetPassword>(async (args) => {
    try {
      const res = await fetch(`${CUSTOMERS_API_BASE}/reset-password`, {
        body: JSON.stringify({
          password: args.password,
          passwordConfirm: args.passwordConfirm,
          token: args.token,
        }),
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'POST',
      })

      if (res.ok) {
        const { data, errors } = await res.json()
        if (errors) throw new Error(errors[0].message)
        setUser(data?.loginUser?.user)
        setStatus(data?.loginUser?.user ? 'loggedIn' : undefined)
      } else {
        throw new Error('Invalid login')
      }
    } catch (_e) {
      throw new Error('An error occurred while attempting to login.')
    }
  }, [])

  return (
    <Context.Provider
      value={{
        create,
        forgotPassword,
        login,
        logout,
        resetPassword,
        setUser,
        status,
        user,
      }}
    >
      {children}
    </Context.Provider>
  )
}

type UseAuth = () => AuthContext  

export const useAuth: UseAuth = () => useContext(Context)
