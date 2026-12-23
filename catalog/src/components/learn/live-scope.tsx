import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../../../registry/ui/button';
import { Input } from '../../../../registry/ui/input';
import { Select } from '../../../../registry/ui/select';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '../../../../registry/ui/dialog';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '../../../../registry/ui/popover';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../../../registry/ui/dropdown-menu';
import { DataTable } from '../../../../registry/ui/data-table';
import { CommandPalette } from '../../../../registry/ui/command-palette';

export const LIVE_SCOPE = {
  React,
  useState,
  useEffect,
  useRef,
  useMemo,
  Button,
  Input,
  Select,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverClose,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DataTable,
  CommandPalette,
} as const;

export type LiveScope = typeof LIVE_SCOPE;
